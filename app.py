from flask import Flask, render_template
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

if __name__ == '__main__':
    app.run(debug=True)