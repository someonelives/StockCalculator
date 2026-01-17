// 侧边栏切换功能
document.addEventListener('DOMContentLoaded', function() {
    // 如果需要额外的交互功能，可以在这里添加
    console.log('投资网站已加载');
    
    // 可选：添加活动链接高亮逻辑（如果Bootstrap的自动激活不起作用）
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.sidebar .nav-link');
    
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
            
            // 移除其他链接的active类
            navLinks.forEach(otherLink => {
                if (otherLink !== link) {
                    otherLink.classList.remove('active');
                }
            });
        }
    });
    
    // 添加侧边栏切换按钮
    createSidebarToggle();
});

// 创建侧边栏切换按钮
function createSidebarToggle() {
    // 检查是否已有切换按钮
    if (document.querySelector('.sidebar-toggle-btn')) {
        return;
    }
    
    // 创建切换按钮
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'sidebar-toggle-btn btn btn-outline-light';
    toggleBtn.type = 'button';
    toggleBtn.setAttribute('aria-controls', 'sidebar');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-list" viewBox="0 0 16 16"><path fill-rule="evenodd" d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5z"/></svg>';
    toggleBtn.title = '切换侧边栏';
    
    // 设置按钮位置
    toggleBtn.style.position = 'fixed';
    toggleBtn.style.top = '10px';
    toggleBtn.style.left = '10px';
    toggleBtn.style.zIndex = '1050';
    toggleBtn.style.backgroundColor = '#343a40';
    toggleBtn.style.borderColor = '#343a40';
    
    document.body.appendChild(toggleBtn);
    
    // 绑定点击事件
    toggleBtn.addEventListener('click', function() {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.toggle('collapse');
        
        // 更新按钮状态提示
        const isCollapsed = sidebar.classList.contains('collapse');
        toggleBtn.setAttribute('aria-expanded', !isCollapsed);
    });
}

// 侧边栏折叠功能（如果需要额外控制）
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('collapse');
}