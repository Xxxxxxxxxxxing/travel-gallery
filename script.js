// 3D 堆叠滚动效果
class StackScroll {
    constructor() {
        this.cards = document.querySelectorAll('.stack-card');
        this.container = document.querySelector('.stack-container');
        this.scrollHint = document.querySelector('.scroll-hint');
        
        if (this.cards.length === 0) return;
        
        this.currentIndex = 0;
        this.isScrolling = false;
        this.scrollThreshold = 50;
        this.touchStartY = 0;
        
        this.init();
    }
    
    init() {
        this.setupCards();
        this.bindEvents();
        this.updateCards();
    }
    
    setupCards() {
        // 初始化卡片位置 - 错落排列
        this.cards.forEach((card, index) => {
            // 设置不同的初始位置，形成堆叠感
            const offsetX = (index - this.currentIndex) * 120;
            const offsetY = (index - this.currentIndex) * 60;
            const offsetZ = (index - this.currentIndex) * -100;
            const rotateY = (index - this.currentIndex) * -15;
            const rotateX = (index - this.currentIndex) * 5;
            
            card.style.transform = `translate(-50%, -50%) 
                                   translate3d(${offsetX}px, ${offsetY}px, ${offsetZ}px) 
                                   rotateY(${rotateY}deg) 
                                   rotateX(${rotateX}deg)`;
            
            // 设置透明度层次
            const distance = Math.abs(index - this.currentIndex);
            card.style.opacity = distance > 2 ? 0 : 1 - (distance * 0.3);
            
            // 当前卡片添加 active 类
            if (index === this.currentIndex) {
                card.classList.add('active');
            }
        });
    }
    
    updateCards() {
        this.cards.forEach((card, index) => {
            const diff = index - this.currentIndex;
            const absDistance = Math.abs(diff);
            
            // 计算位置 - 创建扇形/堆叠效果
            let offsetX, offsetY, offsetZ, rotateY, rotateX, scale, opacity;
            
            if (diff === 0) {
                // 当前卡片 - 居中突出
                offsetX = 0;
                offsetY = 0;
                offsetZ = 100;
                rotateY = 0;
                rotateX = 0;
                scale = 1;
                opacity = 1;
            } else if (diff > 0) {
                // 后面的卡片 - 向右后方排列
                offsetX = diff * 150 + 50;
                offsetY = diff * 40;
                offsetZ = diff * -120;
                rotateY = -25;
                rotateX = 5;
                scale = Math.max(0.7, 1 - diff * 0.1);
                opacity = Math.max(0, 1 - diff * 0.35);
            } else {
                // 前面的卡片 - 向左前方排列
                offsetX = diff * 150 - 50;
                offsetY = diff * 40;
                offsetZ = Math.abs(diff) * -80;
                rotateY = 25;
                rotateX = -5;
                scale = Math.max(0.7, 1 - Math.abs(diff) * 0.1);
                opacity = Math.max(0, 1 - Math.abs(diff) * 0.35);
            }
            
            // 应用变换
            card.style.transform = `translate(-50%, -50%) 
                                   translate3d(${offsetX}px, ${offsetY}px, ${offsetZ}px) 
                                   rotateY(${rotateY}deg) 
                                   rotateX(${rotateX}deg) 
                                   scale(${scale})`;
            card.style.opacity = opacity;
            card.style.zIndex = 100 - absDistance;
            
            // 更新 active 状态
            if (diff === 0) {
                card.classList.add('active');
            } else {
                card.classList.remove('active');
            }
        });
    }
    
    next() {
        if (this.currentIndex < this.cards.length - 1) {
            this.currentIndex++;
            this.updateCards();
            this.updateIndicator();
            this.hideScrollHint();
        }
    }
    
    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.updateCards();
            this.updateIndicator();
            this.hideScrollHint();
        }
    }
    
    hideScrollHint() {
        if (this.scrollHint) {
            this.scrollHint.style.opacity = '0';
            setTimeout(() => {
                this.scrollHint.style.display = 'none';
            }, 500);
        }
    }

    updateIndicator() {
        const currentEl = document.querySelector('.slide-indicator .current');
        const progressEl = document.querySelector('.indicator-progress');
        
        if (currentEl) {
            currentEl.textContent = String(this.currentIndex + 1).padStart(2, '0');
        }
        
        if (progressEl) {
            const progress = ((this.currentIndex + 1) / this.cards.length) * 100;
            progressEl.style.width = `${progress}%`;
        }
    }
    
    bindEvents() {
        // 鼠标滚轮事件 - 累积滚动值以提高灵敏度
        let accumulatedDelta = 0;
        const deltaThreshold = 30; // 降低阈值使触发更容易
        
        window.addEventListener('wheel', (e) => {
            if (this.isScrolling) {
                accumulatedDelta = 0;
                return;
            }
            
            accumulatedDelta += e.deltaY;
            
            if (Math.abs(accumulatedDelta) >= deltaThreshold) {
                this.isScrolling = true;
                accumulatedDelta = 0;
                
                if (e.deltaY > 0) {
                    this.next();
                } else {
                    this.prev();
                }
                
                setTimeout(() => {
                    this.isScrolling = false;
                }, 300); // 减少冷却时间
            }
        }, { passive: true });
        
        // 键盘事件
        window.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                this.next();
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                this.prev();
            }
        });
        
        // 触摸事件（移动端）
        window.addEventListener('touchstart', (e) => {
            this.touchStartY = e.touches[0].clientY;
        }, { passive: true });
        
        window.addEventListener('touchend', (e) => {
            const touchEndY = e.changedTouches[0].clientY;
            const diff = this.touchStartY - touchEndY;
            
            if (Math.abs(diff) > this.scrollThreshold) {
                if (diff > 0) {
                    this.next();
                } else {
                    this.prev();
                }
            }
        }, { passive: true });
        
        // 点击卡片事件
        this.cards.forEach((card, index) => {
            card.addEventListener('click', () => {
                if (index !== this.currentIndex) {
                    this.currentIndex = index;
                    this.updateCards();
                    this.hideScrollHint();
                }
            });
        });
    }
}

// 画廊筛选功能
function initGalleryFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    if (filterBtns.length === 0) return;
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.dataset.filter;
            
            galleryItems.forEach(item => {
                if (filter === 'all' || item.dataset.category === filter) {
                    item.classList.remove('hidden');
                    item.classList.add('fade-in');
                } else {
                    item.classList.add('hidden');
                    item.classList.remove('fade-in');
                }
            });
        });
    });
}

// 导航滚动效果
function initNav() {
    const nav = document.querySelector('.nav');
    if (!nav) return;
    
    // 检查是否在画廊页面
    const isGalleryPage = document.querySelector('.gallery-header');
    if (isGalleryPage) {
        nav.classList.add('nav-light');
    }
}

// 处理 URL 参数
function handleUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    
    if (category) {
        const filterBtn = document.querySelector(`[data-filter="${category}"]`);
        if (filterBtn) {
            filterBtn.click();
        }
    }
}

// 视图切换功能
function initViewToggle() {
    const toggleBtns = document.querySelectorAll('.toggle-btn');
    
    toggleBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const view = this.dataset.view;
            
            // 更新按钮状态
            toggleBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // 切换视图
            if (view === 'grid') {
                window.location.href = 'gallery.html';
            }
            // 如果已经是 stack 视图，不需要操作
        });
    });
}

// 图片详情数据
const photoData = {
    0: {
        title: "阿尔卑斯之晨",
        year: "2024",
        category: "自然风景",
        description: "清晨的第一缕阳光洒在阿尔卑斯山脉上，雪峰被染成了金色。这是我在瑞士旅行时拍摄的照片，那一刻的宁静与壮美让我永生难忘。",
        location: "瑞士 · 阿尔卑斯山",
        camera: "Sony A7R IV",
        date: "2024年3月15日"
    },
    1: {
        title: "京都漫步",
        year: "2024",
        category: "城市风光",
        description: "漫步在京都的古老街道上，两旁是保存完好的传统日式建筑。樱花季节即将到来，整个城市弥漫着淡淡的花香。",
        location: "日本 · 京都",
        camera: "Leica Q2",
        date: "2024年4月2日"
    },
    2: {
        title: "威尼斯运河",
        year: "2024",
        category: "人文纪实",
        description: "威尼斯的运河在夕阳下泛着金光，贡多拉缓缓驶过。这座水上城市的浪漫与历史在每一个细节中流淌。",
        location: "意大利 · 威尼斯",
        camera: "Fujifilm X-T4",
        date: "2024年5月20日"
    },
    3: {
        title: "冰岛瀑布",
        year: "2024",
        category: "自然风景",
        description: "塞里雅兰瀑布的水雾在阳光的折射下形成了一道彩虹。冰岛的自然景观总是让人感到震撼和敬畏。",
        location: "冰岛 · 塞里雅兰",
        camera: "Canon R5",
        date: "2024年6月10日"
    },
    4: {
        title: "纽约天际线",
        year: "2024",
        category: "城市风光",
        description: "从布鲁克林大桥眺望曼哈顿的天际线，摩天大楼在暮色中闪烁着光芒。这座城市永远充满活力和梦想。",
        location: "美国 · 纽约",
        camera: "Sony A7R IV",
        date: "2024年7月4日"
    },
    5: {
        title: "印度色彩",
        year: "2024",
        category: "人文纪实",
        description: "在印度的一个小镇上，当地妇女穿着色彩鲜艳的传统服饰。这里的色彩如此浓烈，仿佛整个国家都在狂欢。",
        location: "印度 · 拉贾斯坦邦",
        camera: "Leica Q2",
        date: "2024年8月15日"
    },
    6: {
        title: "瑞士湖泊",
        year: "2024",
        category: "自然风景",
        description: "卢塞恩湖的水面如镜，倒映着周围的山峦和天空。这里是瑞士最美的地方之一，宁静得让人不想离开。",
        location: "瑞士 · 卢塞恩",
        camera: "Fujifilm X-T4",
        date: "2024年9月5日"
    },
    7: {
        title: "摩洛哥市集",
        year: "2024",
        category: "人文纪实",
        description: "马拉喀什的市集充满了香料的味道和喧闹的人声。色彩斑斓的地毯、陶器和各种手工艺品让人目不暇接。",
        location: "摩洛哥 · 马拉喀什",
        camera: "Canon R5",
        date: "2024年10月12日"
    },
    8: {
        title: "东京夜行",
        year: "2024",
        category: "城市风光",
        description: "东京的夜晚是霓虹灯的海洋。涩谷的十字路口人来人往，每个人都在这座城市中书写着自己的故事。",
        location: "日本 · 东京",
        camera: "Sony A7R IV",
        date: "2024年11月20日"
    }
};

// 灯箱功能
function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox) return;
    
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxYear = document.getElementById('lightbox-year');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxCategory = document.getElementById('lightbox-category');
    const lightboxDescription = document.getElementById('lightbox-description');
    const lightboxLocation = document.getElementById('lightbox-location');
    const lightboxCamera = document.getElementById('lightbox-camera');
    const lightboxDate = document.getElementById('lightbox-date');
    const closeBtn = document.querySelector('.lightbox-close');
    const overlay = document.querySelector('.lightbox-overlay');
    
    // 点击卡片打开灯箱
    const cards = document.querySelectorAll('.stack-card');
    cards.forEach(card => {
        card.addEventListener('click', () => {
            const index = card.dataset.index;
            const data = photoData[index];
            const img = card.querySelector('img');
            
            if (data && img) {
                lightboxImg.src = img.src;
                lightboxImg.alt = img.alt;
                lightboxYear.textContent = data.year;
                lightboxTitle.textContent = data.title;
                lightboxCategory.textContent = data.category;
                lightboxDescription.textContent = data.description;
                lightboxLocation.textContent = data.location;
                lightboxCamera.textContent = data.camera;
                lightboxDate.textContent = data.date;
                
                lightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        });
    });
    
    // 关闭灯箱
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    closeBtn.addEventListener('click', closeLightbox);
    overlay.addEventListener('click', closeLightbox);
    
    // ESC 键关闭
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });
}

// 初始化所有功能
document.addEventListener('DOMContentLoaded', function() {
    // 初始化 3D 堆叠效果
    const stackScroll = new StackScroll();
    
    // 初始化指示器
    stackScroll.updateIndicator();
    
    // 初始化视图切换
    initViewToggle();
    
    // 初始化灯箱
    initLightbox();
    
    // 初始化画廊筛选
    initGalleryFilter();
    
    // 初始化导航
    initNav();
    
    // 处理 URL 参数
    handleUrlParams();
});
