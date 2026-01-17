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
    
    // 初始化侧边栏状态前，先处理导航链接结构
    prepareNavLinks();
    
    // 添加侧边栏切换按钮
    createSidebarToggle();
    
    // 初始化侧边栏状态
    initializeSidebarState();
});

// 准备导航链接结构，将文本包装在span中以便控制显示/隐藏
function prepareNavLinks() {
    const navLinks = document.querySelectorAll('.sidebar .nav-link');
    
    navLinks.forEach(link => {
        // 获取链接中的文本节点（不包括图标i标签）
        const childNodes = Array.from(link.childNodes);
        const textNodes = childNodes.filter(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
        
        if (textNodes.length > 0) {
            // 创建一个span来包装文本
            const textSpan = document.createElement('span');
            textSpan.className = 'nav-text';
            textSpan.textContent = textNodes[0].textContent.trim();
            
            // 替换文本节点为span
            link.insertBefore(textSpan, textNodes[0]);
            link.removeChild(textNodes[0]);
        }
    });
}

// 初始化侧边栏状态
function initializeSidebarState() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('main-content');
    
    // 检查是否有保存的侧边栏状态
    const isCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
    
    // 检测是否为移动设备
    const isMobile = window.innerWidth < 768;
    
    if (isMobile) {
        // 移动设备上的特殊处理
        if (isCollapsed) {
            sidebar.classList.remove('expanded');
            mainContent.classList.add('sidebar-collapsed');
        } else {
            sidebar.classList.remove('expanded'); // 默认移动设备上隐藏侧边栏
            mainContent.classList.add('sidebar-collapsed');
        }
    } else {
        // 桌面设备上的处理
        if (isCollapsed) {
            // 如果之前是折叠状态，则设置为折叠
            sidebar.classList.add('collapsed');
            mainContent.classList.remove('sidebar-expanded');
            mainContent.classList.add('sidebar-collapsed');
        } else {
            // 否则保持展开状态
            sidebar.classList.remove('collapsed');
            mainContent.classList.remove('sidebar-collapsed');
            mainContent.classList.add('sidebar-expanded');
        }
    }
}

// 切换侧边栏状态
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('main-content');
    
    // 检测是否为移动设备
    const isMobile = window.innerWidth < 768;
    
    if (isMobile) {
        // 移动设备上的处理
        const isExpanded = sidebar.classList.contains('expanded');
        if (isExpanded) {
            // 隐藏侧边栏
            sidebar.classList.remove('expanded');
            mainContent.classList.add('sidebar-collapsed');
            localStorage.setItem('sidebarCollapsed', 'true');
        } else {
            // 显示侧边栏
            sidebar.classList.add('expanded');
            mainContent.classList.remove('sidebar-collapsed');
            localStorage.setItem('sidebarCollapsed', 'false');
        }
    } else {
        // 桌面设备上的处理
        const isCollapsed = sidebar.classList.contains('collapsed');
        
        if (isCollapsed) {
            // 展开侧边栏
            sidebar.classList.remove('collapsed');
            mainContent.classList.remove('sidebar-collapsed');
            mainContent.classList.add('sidebar-expanded');
            localStorage.setItem('sidebarCollapsed', 'false');
        } else {
            // 折叠侧边栏
            sidebar.classList.add('collapsed');
            mainContent.classList.remove('sidebar-expanded');
            mainContent.classList.add('sidebar-collapsed');
            localStorage.setItem('sidebarCollapsed', 'true');
        }
    }
}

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
        toggleSidebar();
    });
}

// 监听窗口大小变化，以便在桌面和移动视图之间切换时正确处理
window.addEventListener('resize', function() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('main-content');
    
    const isMobile = window.innerWidth < 768;
    const isCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';
    
    if (isMobile) {
        // 移动设备上总是隐藏侧边栏，除非特别展开
        if (!sidebar.classList.contains('expanded')) {
            sidebar.classList.remove('collapsed'); // 确保桌面端的collapsed类被移除
            mainContent.classList.remove('sidebar-expanded'); // 确保desktop classes被移除
            mainContent.classList.add('sidebar-collapsed');
        }
    } else {
        // 桌面设备上根据保存的状态设置
        if (isCollapsed) {
            sidebar.classList.add('collapsed');
            mainContent.classList.remove('sidebar-expanded');
            mainContent.classList.add('sidebar-collapsed');
        } else {
            sidebar.classList.remove('collapsed');
            mainContent.classList.remove('sidebar-collapsed');
            mainContent.classList.add('sidebar-expanded');
        }
    }
});