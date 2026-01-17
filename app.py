from flask import Flask, render_template, request, jsonify
import math

app = Flask(__name__)


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/macro_data')
def macro_data():
    return render_template('macro_data.html')


@app.route('/stop_loss_profit')
def stop_loss_profit():
    return render_template('stop_loss_profit.html')


# ==========================================
# 核心算法引擎：2% 风险模型 (Risk Model)
# ==========================================
def calculate_safe_position(principal, buy_price, stop_loss_pct):
    """
    根据 2% 风险模型计算安全仓位。
    核心公式：仓位股数 = (总本金 * 2%) / (买入价 - 止损价)
    """
    # 1. 确定账户最大允许亏损额 (Max Account Risk)
    max_risk_money = principal * 0.02

    # 2. 计算单股亏损额 (Risk Per Share)
    # 止损价保留2位小数，模拟真实挂单
    stop_loss_price = round(buy_price * (1 - stop_loss_pct / 100.0), 2)
    loss_per_share = buy_price - stop_loss_price

    # 异常保护
    if loss_per_share <= 0: return None

    # 3. 计算风控仓位 (Position Sizing)
    # 结果向下取整到 100 股 (A股一手)
    raw_share_count = max_risk_money / loss_per_share
    share_count = math.floor(raw_share_count / 100) * 100

    if share_count == 0: return None

    # 4. 计算衍生数据
    position_value = share_count * buy_price
    position_ratio = round((position_value / principal) * 100, 2)
    actual_risk = round(share_count * loss_per_share, 2)

    return {
        'share_count': share_count,
        'stop_loss_price': stop_loss_price,
        'loss_per_share': round(loss_per_share, 2),
        'position_value': round(position_value, 2),
        'position_ratio': position_ratio,
        'actual_risk': actual_risk,  # 实际会亏多少
        'max_allowed_risk': max_risk_money  # 理论上限 (用于展示)
    }


def floor_100(num):
    return int(num // 100 * 100)


@app.route('/api/calculate', methods=['POST'])
def api_calculate():
    try:
        data = request.json

        # 数据清洗与验证
        try:
            stock_name = data.get('stockName', '未知标的')
            principal = float(data.get('principalAmount', 0))
            buy_price = float(data.get('buyPrice', 0))
            style = data.get('investmentStyle', 'trend')
            # 获取用户输入的止损作为"标准趋势"的参考，默认7%
            user_sl_input = float(data.get('customStopLoss', 7))
        except (ValueError, TypeError):
            return jsonify({'error': '请输入有效的数字'}), 400

        if principal <= 0 or buy_price <= 0:
            return jsonify({'error': '本金和买入价必须大于0'}), 400

        # 定义四种策略的止损参数 (不同风格 -> 不同止损 -> 不同仓位)
        strategy_configs = {
            'aggressive': {  # 爆发型 (窄止损 -> 大仓位)
                'name': '爆发位风格',
                'sl_pct': 3.5
            },
            'trend': {  # 趋势型 (标准止损 -> 标准仓位)
                'name': '标准趋势风格',
                'sl_pct': user_sl_input
            },
            'support': {  # 结构型 (宽止损 -> 小仓位)
                'name': '技术结构风格',
                'sl_pct': 10.0
            },
            'atr': {  # 波动型 (动态止损 -> 动态仓位)
                'name': '波动率风格',
                'sl_pct': user_sl_input * 0.8  # 假设比趋势略窄
            }
        }

        details = {}

        for key, config in strategy_configs.items():
            sl_pct = config['sl_pct']

            # A. 计算基础仓位 (严格遵守2%模型)
            pos_data = calculate_safe_position(principal, buy_price, sl_pct)

            if not pos_data:
                details[key] = {'error': '资金不足或止损设置不合理，无法开仓'}
                continue

            shares = pos_data['share_count']
            lps = pos_data['loss_per_share']
            profit_data = {}

            # B. 计算分步精确盈利 (Profit Taking)

            # 1. 趋势型 (分三批: 1:1, 2:1, 3:1)
            if key == 'trend':
                # 目标价
                p1 = buy_price + lps * 1.0
                p2 = buy_price + lps * 2.0
                p3 = buy_price + lps * 3.0

                # 分仓
                s1 = floor_100(shares / 3)
                s2 = floor_100(shares / 3)
                s3 = shares - s1 - s2

                # 分步利润
                profit1 = s1 * (p1 - buy_price)
                profit2 = s2 * (p2 - buy_price)
                profit3 = s3 * (p3 - buy_price)

                profit_data = {
                    'total_profit': round(profit1 + profit2 + profit3, 2),
                    'target_price_final': round(p3, 2),
                    'steps': [
                        {'price': round(p1, 2), 'shares': s1, 'gain': round(profit1, 2), 'desc': '成本保护'},
                        {'price': round(p2, 2), 'shares': s2, 'gain': round(profit2, 2), 'desc': '锁定胜果'},
                        {'price': round(p3, 2), 'shares': s3, 'gain': round(profit3, 2), 'desc': '趋势博弈'}
                    ]
                }


            # 2. 爆发型 (情绪缩量: 分两步止盈)
            # 逻辑优化：
            # 第一步：3.5倍 R。这是"情绪加速期"，大量获利盘此时会兑现，我们跟随卖出一半保平安。
            # 第二步：5.5倍 R。这是"情绪衰竭期" (通常对应天量滞涨/长上影线)，是主力出货点，必须清仓。
            elif key == 'aggressive':
                s_half = floor_100(shares / 2)
                s_rem = shares - s_half

                # 目标1：情绪加速点 (3.5R)
                target1 = buy_price + lps * 3.5
                profit1 = s_half * (target1 - buy_price)

                # 目标2：情绪衰竭点 (5.5R - 预估天量位置)
                target2 = buy_price + lps * 5.5
                profit2 = s_rem * (target2 - buy_price)

                total_profit = profit1 + profit2

                profit_data = {
                    'total_profit': round(total_profit, 2),
                    'target_price_final': round(target2, 2),
                    'steps': [
                        {
                            'price': round(target1, 2),
                            'shares': s_half,
                            'gain': round(profit1, 2),
                            'desc': '情绪加速 (3.5倍R) 锁利'
                        },
                        {
                            'price': round(target2, 2),
                            'shares': s_rem,
                            'gain': round(profit2, 2),
                            'desc': '天量见顶 (5.5倍R) 清仓'
                        }
                    ]
                }

            # 3. 结构型/数学 (单次: 3.0倍盈亏比)
            elif key == 'support':
                target = buy_price + lps * 3.0
                profit_total = shares * (target - buy_price)

                profit_data = {
                    'total_profit': round(profit_total, 2),
                    'target_price_final': round(target, 2),
                    'steps': [
                        {'price': round(target, 2), 'shares': shares, 'gain': round(profit_total, 2),
                         'desc': '阻力位全出'}
                    ]
                }

            # 4. 波动型 (趋势追踪)
            elif key == 'atr':
                # 估算一个 2.5 倍 R 的期望值用于展示
                target_est = buy_price + lps * 2.5
                profit_est = shares * (target_est - buy_price)

                profit_data = {
                    'total_profit': round(profit_est, 2),
                    'target_price_final': f"{round(target_est, 2)} (预估)",
                    'steps': [
                        {'price': '20日均线', 'shares': shares, 'gain': round(profit_est, 2), 'desc': '跌破离场'}
                    ]
                }

            details[key] = {
                'position': pos_data,
                'profit': profit_data
            }

        # 智能推荐逻辑
        recommend_map = {
            'aggressive': 'aggressive',
            'trend': 'trend',
            'support': 'support',
            'atr': 'atr'
        }
        recommended_key = recommend_map.get(style, 'trend')

        return jsonify({
            'stockName': stock_name,
            'recommended_strategy': recommended_key,
            'details': details
        })

    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'error': '服务器计算异常'}), 500


if __name__ == '__main__':
    app.run(debug=True)