const videoDatabase = [
    {
        url: "https://www.youtube.com/watch?v=QEzV8UyRpfk",
        title: "Di serang sama Kartel Ackerman njir 😹😹",
        description: "Gaming funny moments compilation with special effects",
        duration: "12:09",
        category: "Gaming Funny",
        year: "2025",
        tags: ["gaming", "funny", "montage", "mobile"],
        type: "long"
    },
    {
        url: "https://www.youtube.com/watch?v=vIn1ffee5Eo",
        title: "CS2 Funny Edit",
        description: "Exe i think",
        duration: "0:30",
        category: "Gaming Funny",
        year: "2025",
        tags: ["gaming", "funny", "montage", "mobile"],
        type: "long"
    },
    {
        url: "/videos/Fortnite Montage Kill.mp4",
        title: "Fortnite Montage Kill Edit",
        description: "Montage Kill with Sfx Edit",
        duration: "0:42",
        category: "Gaming Funny",
        year: "2025",
        tags: ["gaming", "funny", "montage", "mobile"],
        type: "long"
    },
    {
        url: "/videos/Lethal Company surprise.mp4",
        title: "Lethal Company Funny Edit",
        description: "Sub And Sfx Edit",
        duration: "0:42",
        category: "Gaming Funny",
        year: "2025",
        tags: ["gaming", "funny", "montage", "mobile"],
        type: "long"
    },
    {
        url: "/videos/sutris mutung.mp4",
        title: "Shawarma Roblox Gameplay - Sutris Mutung",
        description: "Gaming funny moments compilation with special effects",
        duration: "1:06",
        category: "Gaming Funny",
        year: "2025",
        tags: ["gaming", "clip", "instagram story"],
        type: "long"
    },
    {
        url: "/videos/im not gomen u bro.mp4",
        title: "Efootball Funny moment",
        description: "Gaming funny moments compilation with special effects",
        duration: "0:37",
        category: "Gaming Funny",
        year: "2025",
        tags: ["gaming", "clip", "instagram story"],
        type: "long"
    },
    {
        url: "https://www.youtube.com/shorts/7DNH7XstZ-s",
        title: "Gak tau Lagi Lethal Company Part 1",
        description: "Funny gaming moments from Lethal Company gameplay",
        duration: "0:40",
        category: "Funny Gaming Edit Shorts",
        year: "2024",
        tags: ["short", "vertical", "trending", "gaming", "funny"],
        type: "short"
    },
    {
        url: "https://www.youtube.com/shorts/UxjGdjgEpXU",
        title: "Gak tau Lagi Lethal Company Part 2",
        description: "Funny gaming moments from Lethal Company gameplay",
        duration: "0:46",
        category: "Funny Gaming Edit Shorts",
        year: "2024",
        tags: ["short", "vertical", "trending", "gaming", "funny"],
        type: "short"
    }
];

const config = {
    videosPerPage: 6,
    initialDisplayCount: 6,
    animationDelay: 100,
    localVideoThumbnailTime: 2, // Detik keberapa untuk ambil thumbnail
    maxVideoSizeMB: 50 // Max size video lokal
};

// ===== STATE MANAGEMENT =====
let currentPage = {
    long: 1,
    short: 1
};

let allVideosLoaded = {
    long: false,
    short: false
};

let isLoading = false;
const localVideoThumbnails = new Map(); // Cache untuk thumbnail lokal

// ===== DOM ELEMENTS =====
const elements = {
    navMenu: document.querySelector('.nav-menu'),
    menuToggle: document.querySelector('.menu-toggle'),
    videoModal: document.getElementById('videoModal'),
    modalClose: document.getElementById('modalClose'),
    modalOverlay: document.getElementById('modalOverlay'),
    videoContainer: document.getElementById('videoContainer'),
    modalTitle: document.getElementById('modalTitle'),
    modalDesc: document.getElementById('modalDesc'),
    modalPlatform: document.getElementById('modalPlatform'),
    modalDuration: document.getElementById('modalDuration'),
    modalTags: document.getElementById('modalTags'),
    longGrid: document.getElementById('long-videos-grid'),
    shortGrid: document.getElementById('short-videos-grid'),
    loadMoreLong: document.getElementById('load-more-long'),
    loadMoreShort: document.getElementById('load-more-short'),
    longLoadMoreContainer: document.getElementById('long-load-more-container'),
    shortLoadMoreContainer: document.getElementById('short-load-more-container'),
    backToTop: document.getElementById('backToTop'),
    currentYear: document.getElementById('current-year')
};

// ===== PLATFORM DETECTION & EMBED GENERATION =====
function detectPlatform(url) {
    if (!url) return 'custom';
    
    // Cek dulu apakah ini video lokal
    if (url.match(/\.(mp4|webm|ogg|mov|avi|m4v|mkv)$/i) || 
        url.startsWith('/videos/') || 
        url.startsWith('./videos/') ||
        url.startsWith('videos/')) {
        return 'local';
    }
    
    const urlLower = url.toLowerCase();
    
    if (urlLower.includes('youtube.com/watch') || urlLower.includes('youtu.be')) {
        return 'youtube';
    } else if (urlLower.includes('youtube.com/shorts')) {
        return 'youtube-shorts';
    } else if (urlLower.includes('tiktok.com')) {
        return 'tiktok';
    } else if (urlLower.includes('instagram.com')) {
        return 'instagram';
    } else if (urlLower.includes('facebook.com') || urlLower.includes('fb.watch')) {
        return 'facebook';
    } else if (urlLower.includes('drive.google.com')) {
        return 'gdrive';
    } else if (urlLower.includes('vimeo.com')) {
        return 'vimeo';
    } else if (urlLower.includes('dailymotion.com')) {
        return 'dailymotion';
    }
    
    return 'custom';
}

// Fungsi untuk extract video ID dari berbagai platform
function extractVideoId(url, platform) {
    try {
        switch(platform) {
            case 'youtube':
                // Support semua format YouTube URL
                const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
                const match = url.match(regExp);
                return (match && match[2].length === 11) ? match[2] : null;
                
            case 'youtube-shorts':
                // Untuk YouTube Shorts - extract dari shorts/ atau /shorts/
                // Juga support format embed biasa
                const shortsMatch = url.match(/(?:shorts\/|embed\/|watch\?v=)([a-zA-Z0-9_-]{11})/);
                if (shortsMatch) return shortsMatch[1];
                
                // Coba format lain
                const shortsMatch2 = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/);
                if (shortsMatch2) return shortsMatch2[1];
                
                return null;
                
            case 'gdrive':
                const driveMatch = url.match(/\/d\/([^\/]+)/);
                return driveMatch ? driveMatch[1] : null;
                
            case 'tiktok':
                const tiktokParts = url.split('/video/');
                return tiktokParts.length > 1 ? tiktokParts[1] : null;
                
            case 'instagram':
                const instaParts = url.split('/p/');
                if (instaParts.length > 1) {
                    return instaParts[1].split('/')[0];
                }
                return null;
                
            case 'vimeo':
                const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
                return vimeoMatch ? vimeoMatch[1] : null;
                
            default:
                return null;
        }
    } catch (error) {
        console.error('Error extracting video ID:', error);
        return null;
    }
}

// ===== AUTO-GENERATE THUMBNAIL UNTUK VIDEO LOKAL =====
async function generateLocalThumbnail(videoUrl) {
    // Cek cache dulu
    if (localVideoThumbnails.has(videoUrl)) {
        return localVideoThumbnails.get(videoUrl);
    }
    
    return new Promise((resolve) => {
        const video = document.createElement('video');
        video.crossOrigin = "anonymous";
        video.preload = "metadata";
        
        // Set timeout jika video terlalu besar/lama load
        const timeoutId = setTimeout(() => {
            console.warn('Thumbnail generation timeout for:', videoUrl);
            video.remove();
            const fallback = getLocalVideoFallbackThumbnail(videoUrl);
            localVideoThumbnails.set(videoUrl, fallback);
            resolve(fallback);
        }, 5000);
        
        video.addEventListener('loadeddata', function() {
            if (this.duration) {
                // Ambil frame dari waktu yang ditentukan
                this.currentTime = Math.min(config.localVideoThumbnailTime, this.duration * 0.1);
            } else {
                this.currentTime = 0;
            }
        });
        
        video.addEventListener('seeked', function() {
            clearTimeout(timeoutId);
            
            try {
                const canvas = document.createElement('canvas');
                canvas.width = this.videoWidth || 800;
                canvas.height = this.videoHeight || 450;
                
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                if (this.videoWidth > 0 && this.videoHeight > 0) {
                    ctx.drawImage(this, 0, 0, canvas.width, canvas.height);
                } else {
                    // Draw placeholder jika video tidak valid
                    ctx.fillStyle = '#3b82f6';
                    ctx.font = 'bold 24px Arial';
                    ctx.textAlign = 'center';
                    ctx.fillText('VIDEO', canvas.width/2, canvas.height/2 - 10);
                    ctx.font = '16px Arial';
                    ctx.fillText('Local Video', canvas.width/2, canvas.height/2 + 20);
                }
                
                const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.8);
                localVideoThumbnails.set(videoUrl, thumbnailUrl);
                video.remove();
                resolve(thumbnailUrl);
            } catch (error) {
                console.error('Error generating thumbnail:', error);
                const fallback = getLocalVideoFallbackThumbnail(videoUrl);
                localVideoThumbnails.set(videoUrl, fallback);
                video.remove();
                resolve(fallback);
            }
        });
        
        video.addEventListener('error', function() {
            clearTimeout(timeoutId);
            console.error('Error loading video for thumbnail:', videoUrl);
            const fallback = getLocalVideoFallbackThumbnail(videoUrl);
            localVideoThumbnails.set(videoUrl, fallback);
            video.remove();
            resolve(fallback);
        });
        
        video.src = videoUrl;
    });
}

function getLocalVideoFallbackThumbnail(videoUrl) {
    // Generate deterministic color based on video URL
    const colors = [
        '3b82f6', // blue
        '10b981', // emerald
        'f59e0b', // amber
        'ef4444', // red
        '8b5cf6', // violet
        'ec4899', // pink
        '14b8a6', // teal
    ];
    
    const hash = videoUrl.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const colorIndex = hash % colors.length;
    const color = colors[colorIndex];
    
    const isLong = videoUrl.includes('/long/') || !videoUrl.includes('/short/');
    const dimensions = isLong ? '800x450' : '400x700';
    
    return `https://placehold.co/${dimensions}/1e293b/${color}?text=Local+Video&font=inter`;
}

// ===== EMBED CODE GENERATION (SEMUA PLATFORM) =====
function generateEmbedCode(url, platform) {
    const videoId = extractVideoId(url, platform);
    
    // Khusus video lokal
    if (platform === 'local') {
        return generateLocalVideoEmbed(url);
    }
    
    if (!videoId) {
        return generateFallbackHTML(url, platform);
    }
    
    switch(platform) {
        case 'youtube':
            return `
                <div class="embed-container youtube-embed">
                    <iframe 
                        src="https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0"
                        title="YouTube video player"
                        frameborder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerpolicy="strict-origin-when-cross-origin"
                        allowfullscreen>
                    </iframe>
                </div>
            `;
            
        case 'youtube-shorts':
            // YouTube Shorts BISA diembed dengan format biasa
            return `
                <div class="embed-container youtube-shorts-embed">
                    <iframe 
                        src="https://www.youtube.com/embed/${videoId}?autoplay=1"
                        title="YouTube Shorts"
                        frameborder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerpolicy="strict-origin-when-cross-origin"
                        allowfullscreen>
                    </iframe>
                </div>
            `;
            
        case 'gdrive':
            // Fallback karena CSP issues
            return generateDriveFallback(url, videoId);
            
        case 'tiktok':
            return `
                <div class="embed-container tiktok-embed">
                    <iframe 
                        src="https://www.tiktok.com/embed/v2/${videoId}"
                        frameborder="0"
                        allowfullscreen>
                    </iframe>
                </div>
            `;
            
        case 'instagram':
            return `
                <div class="embed-container instagram-embed">
                    <iframe 
                        src="https://www.instagram.com/p/${videoId}/embed"
                        frameborder="0"
                        allowfullscreen>
                    </iframe>
                </div>
            `;
            
        case 'vimeo':
            return `
                <div class="embed-container vimeo-embed">
                    <iframe 
                        src="https://player.vimeo.com/video/${videoId}?autoplay=1"
                        frameborder="0"
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowfullscreen>
                    </iframe>
                </div>
            `;
            
        case 'facebook':
            return generateFacebookEmbed(url);
            
        default:
            return generateFallbackHTML(url, platform);
    }
}

// ===== LOCAL VIDEO EMBED =====
function generateLocalVideoEmbed(videoUrl) {
    return `
        <div class="local-video-player">
            <video 
                id="localVideoPlayer"
                controls 
                autoplay
                playsinline
                preload="auto"
                style="width:100%; height:100%; background:#000; border-radius:8px;">
                <source src="${videoUrl}" type="video/mp4">
                <source src="${videoUrl.replace('.mp4', '.webm')}" type="video/webm">
                Your browser doesn't support HTML5 video.
            </video>
        </div>
    `;
}

// ===== FALLBACK GENERATORS =====
function generateDriveFallback(url, videoId) {
    const thumbnailUrl = `https://drive.google.com/thumbnail?id=${videoId}&sz=w800`;
    
    return `
        <div class="drive-fallback">
            <div class="drive-preview">
                <img src="${thumbnailUrl}" alt="Google Drive Preview" 
                     onerror="this.src='https://placehold.co/800x450/1e293b/4285f4?text=Google+Drive&font=inter'">
                <div class="drive-overlay">
                    <div class="drive-play-button">
                        <i class="fab fa-google-drive"></i>
                        <span>View on Google Drive</span>
                    </div>
                </div>
            </div>
            <div class="drive-info">
                <h3>Google Drive Video</h3>
                <p>Due to security restrictions, this video cannot be embedded directly.</p>
                <a href="${url}" target="_blank" rel="noopener noreferrer" class="btn-drive">
                    <i class="fab fa-google-drive"></i> Open in Google Drive
                </a>
            </div>
        </div>
    `;
}

function generateFacebookEmbed(url) {
    return `
        <div class="facebook-fallback">
            <div class="facebook-info">
                <i class="fab fa-facebook fa-3x"></i>
                <h3>Facebook Video</h3>
                <p>Facebook videos require authentication to embed. Please watch directly on Facebook.</p>
                <a href="${url}" target="_blank" rel="noopener noreferrer" class="btn-facebook">
                    <i class="fab fa-facebook"></i> Watch on Facebook
                </a>
            </div>
        </div>
    `;
}

function generateFallbackHTML(url, platform) {
    const platformName = platform === 'youtube-shorts' ? 'YouTube Shorts' : 
                        platform.charAt(0).toUpperCase() + platform.slice(1);
    
    return `
        <div class="embed-fallback">
            <div class="fallback-icon">
                <i class="fas fa-exclamation-triangle"></i>
            </div>
            <h3>Cannot Embed Video</h3>
            <p>This ${platformName} video cannot be embedded directly. Please watch it on ${platformName}.</p>
            <div class="fallback-actions">
                <a href="${url}" target="_blank" rel="noopener noreferrer" class="btn-watch">
                    <i class="fab fa-${platform === 'youtube-shorts' ? 'youtube' : platform}"></i> 
                    Watch on ${platformName}
                </a>
            </div>
        </div>
    `;
}

// ===== THUMBNAIL GENERATION =====
async function getThumbnailUrl(url, platform) {
    // Untuk video lokal, generate thumbnail
    if (platform === 'local') {
        try {
            const thumbnail = await generateLocalThumbnail(url);
            return thumbnail;
        } catch (error) {
            console.error('Error getting local thumbnail:', error);
            return getLocalVideoFallbackThumbnail(url);
        }
    }
    
    const videoId = extractVideoId(url, platform);
    
    if (!videoId) {
        return `https://placehold.co/800x450/1e293b/00b4d8?text=Thumbnail&font=inter`;
    }
    
    switch(platform) {
        case 'youtube':
        case 'youtube-shorts':
            return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
            
        case 'gdrive':
            return `https://drive.google.com/thumbnail?id=${videoId}&sz=w800`;
            
        case 'tiktok':
            return `https://placehold.co/800x450/1e293b/000000?text=TikTok&font=inter`;
            
        case 'instagram':
            return `https://placehold.co/800x450/1e293b/e1306c?text=Instagram&font=inter`;
            
        case 'vimeo':
            return `https://placehold.co/800x450/1e293b/1ab7ea?text=Vimeo&font=inter`;
            
        default:
            return `https://placehold.co/800x450/1e293b/00b4d8?text=${platform.toUpperCase()}&font=inter`;
    }
}

// ===== GET PLATFORM DISPLAY NAME =====
function getPlatformDisplayName(platform) {
    const platformNames = {
        'youtube': 'YouTube',
        'youtube-shorts': 'YouTube Shorts',
        'tiktok': 'TikTok',
        'instagram': 'Instagram',
        'facebook': 'Facebook',
        'gdrive': 'Google Drive',
        'vimeo': 'Vimeo',
        'dailymotion': 'Dailymotion',
        'local': 'Local Video',
        'custom': 'Video'
    };
    
    return platformNames[platform] || 'Video';
}

// ===== GET PLATFORM ICON =====
function getPlatformIcon(platform) {
    const platformIcons = {
        'youtube': 'fab fa-youtube',
        'youtube-shorts': 'fab fa-youtube',
        'tiktok': 'fab fa-tiktok',
        'instagram': 'fab fa-instagram',
        'facebook': 'fab fa-facebook',
        'gdrive': 'fab fa-google-drive',
        'vimeo': 'fab fa-vimeo',
        'dailymotion': 'fas fa-play-circle',
        'local': 'fas fa-video',
        'custom': 'fas fa-video'
    };
    
    return platformIcons[platform] || 'fas fa-video';
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    initWebsite();
    setupEventListeners();
    // Load videos setelah event listeners setup
    setTimeout(() => loadVideos(), 100);
});

// ===== MAIN FUNCTIONS =====
async function initWebsite() {
    // Set current year in footer
    if (elements.currentYear) {
        elements.currentYear.textContent = new Date().getFullYear();
    }
    
    // Hide loading placeholders
    hideLoadingPlaceholders();
    
    // Update load more buttons setelah delay
    setTimeout(() => {
        updateLoadMoreButtons();
    }, 500);
}

async function loadVideos() {
    // Filter videos by type
    const longVideos = videoDatabase.filter(video => video.type === 'long');
    const shortVideos = videoDatabase.filter(video => video.type === 'short');
    
    // Display initial videos
    await displayVideos('long', 0, config.initialDisplayCount);
    await displayVideos('short', 0, config.initialDisplayCount);
    
    // Show message jika tidak ada video
    if (longVideos.length === 0) {
        showNoVideosMessage('long');
    }
    if (shortVideos.length === 0) {
        showNoVideosMessage('short');
    }
}

async function displayVideos(type, startIndex, count) {
    const grid = type === 'long' ? elements.longGrid : elements.shortGrid;
    const videos = videoDatabase.filter(video => video.type === type);
    const endIndex = Math.min(startIndex + count, videos.length);
    
    // Remove loading placeholder jika ada
    const loadingPlaceholder = grid.querySelector('.loading-placeholder');
    if (loadingPlaceholder) {
        loadingPlaceholder.remove();
    }
    
    // Remove no videos message jika ada dan ada video
    const noVideosMsg = grid.querySelector('.no-videos-message');
    if (noVideosMsg && videos.length > 0) {
        noVideosMsg.remove();
    }
    
    // Display videos dengan async untuk thumbnail generation
    for (let i = startIndex; i < endIndex; i++) {
        const video = videos[i];
        const videoElement = await createVideoElement(video, i);
        grid.appendChild(videoElement);
        
        // Animation dengan delay
        setTimeout(() => {
            videoElement.classList.add('visible');
        }, (i - startIndex) * config.animationDelay);
    }
    
    // Update load more button
    updateLoadMoreButtons();
}

async function createVideoElement(video, index) {
    const platform = detectPlatform(video.url);
    const isLong = video.type === 'long';
    
    const videoElement = document.createElement('div');
    videoElement.className = `video-item ${video.type}-video`;
    videoElement.setAttribute('data-url', video.url);
    videoElement.setAttribute('data-platform', platform);
    videoElement.setAttribute('data-index', index);
    videoElement.setAttribute('data-title', video.title);
    videoElement.setAttribute('data-description', video.description);
    videoElement.setAttribute('data-duration', video.duration);
    videoElement.setAttribute('data-tags', JSON.stringify(video.tags || []));
    
    // Generate thumbnail URL (async untuk video lokal)
    const thumbnailUrl = await getThumbnailUrl(video.url, platform);
    
    // Get platform display name and icon
    const platformDisplayName = getPlatformDisplayName(platform);
    const platformIcon = getPlatformIcon(platform);
    
    // Struktur HTML baru: Thumbnail only dengan source badge di bawah
    const videoHtml = `
        <div class="video-thumbnail">
            <img src="${thumbnailUrl}" 
                 alt="${video.title}" 
                 loading="lazy"
                 class="video-thumb-img"
                 onerror="this.src='https://placehold.co/${isLong ? '800x450' : '400x700'}/1e293b/94a3b8?text=Thumbnail&font=inter'">
            <div class="video-overlay">
                <div class="play-button">
                    <i class="fas fa-play"></i>
                </div>
                <div class="duration-badge">
                    <i class="fas fa-clock"></i> ${video.duration || 'N/A'}
                </div>
            </div>
        </div>
        <div class="platform-source-badge ${platform}">
            <i class="${platformIcon}"></i>
            <span>${platformDisplayName}</span>
        </div>
    `;
    
    videoElement.innerHTML = videoHtml;
    
    // ===== EVENT LISTENER LANGSUNG =====
    videoElement.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        openVideoModal(this);
    });
    
    return videoElement;
}

function hideLoadingPlaceholders() {
    const placeholders = document.querySelectorAll('.loading-placeholder');
    placeholders.forEach(placeholder => {
        placeholder.style.display = 'none';
    });
}

function showNoVideosMessage(type) {
    const grid = type === 'long' ? elements.longGrid : elements.shortGrid;
    const container = type === 'long' ? elements.longLoadMoreContainer : elements.shortLoadMoreContainer;
    
    const messageHtml = `
        <div class="no-videos-message">
            <i class="fas fa-video-slash"></i>
            <h3>No ${type} videos yet</h3>
            <p>Add your ${type} videos to the videoDatabase in script.js to see them here.</p>
        </div>
    `;
    
    grid.innerHTML = messageHtml;
    if (container) {
        container.style.display = 'none';
    }
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
    // Mobile menu
    if (elements.menuToggle) {
        elements.menuToggle.addEventListener('click', toggleMobileMenu);
    }
    
    // Smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        if (anchor.getAttribute('href') !== '#') {
            anchor.addEventListener('click', handleSmoothScroll);
        }
    });
    
    // Event delegation untuk video items (backup)
    document.addEventListener('click', function(e) {
        const videoItem = e.target.closest('.video-item');
        
        if (videoItem) {
            e.preventDefault();
            e.stopPropagation();
            openVideoModal(videoItem);
            return false;
        }
        
        if (e.target.closest('.load-more-btn')) {
            return;
        }
    });
    
    // Close modal events
    if (elements.modalClose) {
        elements.modalClose.addEventListener('click', closeVideoModal);
    }
    
    if (elements.modalOverlay) {
        elements.modalOverlay.addEventListener('click', closeVideoModal);
    }
    
    // Load more buttons
    if (elements.loadMoreLong) {
        elements.loadMoreLong.addEventListener('click', () => loadMoreVideos('long'));
    }
    
    if (elements.loadMoreShort) {
        elements.loadMoreShort.addEventListener('click', () => loadMoreVideos('short'));
    }
    
    // Back to top
    if (elements.backToTop) {
        elements.backToTop.addEventListener('click', scrollToTop);
        window.addEventListener('scroll', toggleBackToTopButton);
    }
    
    // Escape key untuk close modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && elements.videoModal.classList.contains('active')) {
            closeVideoModal();
        }
    });
    
    // Active nav link
    window.addEventListener('scroll', highlightActiveNavLink);
    
    // Close mobile menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (elements.navMenu.classList.contains('active')) {
                toggleMobileMenu();
            }
        });
    });
    
    // Handle modal video cleanup
    elements.videoModal.addEventListener('transitionend', function(e) {
        if (!this.classList.contains('active')) {
            const videoPlayer = this.querySelector('video');
            if (videoPlayer) {
                videoPlayer.pause();
                videoPlayer.currentTime = 0;
            }
            
            // Hapus semua iframe untuk cleanup memory
            const iframes = this.querySelectorAll('iframe');
            iframes.forEach(iframe => iframe.remove());
        }
    });
}

// ===== NAVIGATION FUNCTIONS =====
function toggleMobileMenu() {
    const isActive = elements.navMenu.classList.toggle('active');
    elements.menuToggle.innerHTML = isActive 
        ? '<i class="fas fa-times"></i>' 
        : '<i class="fas fa-bars"></i>';
}

function handleSmoothScroll(e) {
    e.preventDefault();
    
    const targetId = this.getAttribute('href');
    const targetElement = document.querySelector(targetId);
    
    if (targetElement) {
        if (elements.navMenu.classList.contains('active')) {
            elements.navMenu.classList.remove('active');
            elements.menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
        }
        
        window.scrollTo({
            top: targetElement.offsetTop - 80,
            behavior: 'smooth'
        });
    }
}

function highlightActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    const scrollPos = window.scrollY + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

// ===== VIDEO MODAL FUNCTIONS =====
function openVideoModal(videoItem) {
    const videoUrl = videoItem.getAttribute('data-url');
    const platform = videoItem.getAttribute('data-platform');
    const title = videoItem.getAttribute('data-title');
    const description = videoItem.getAttribute('data-description');
    const duration = videoItem.getAttribute('data-duration');
    const tags = JSON.parse(videoItem.getAttribute('data-tags') || '[]');
    
    // Generate embed code
    const embedCode = generateEmbedCode(videoUrl, platform);
    
    // Set ke modal container
    if (elements.videoContainer) {
        elements.videoContainer.innerHTML = embedCode;
        
        // Setup controls untuk video lokal
        if (platform === 'local') {
            setTimeout(setupLocalVideoControls, 100);
        }
    } else {
        return;
    }
    
    // Set modal content
    if (elements.modalTitle) elements.modalTitle.textContent = title;
    if (elements.modalDesc) elements.modalDesc.textContent = description || 'No description available';
    if (elements.modalPlatform) {
        elements.modalPlatform.textContent = getPlatformDisplayName(platform);
        elements.modalPlatform.className = 'platform-badge ' + platform;
    }
    if (elements.modalDuration) elements.modalDuration.textContent = duration || 'N/A';
    
    // Set tags
    if (elements.modalTags) {
        if (tags.length > 0) {
            elements.modalTags.innerHTML = tags.map(tag => 
                `<span class="tag">${tag}</span>`
            ).join('');
            elements.modalTags.style.display = 'flex';
        } else {
            elements.modalTags.style.display = 'none';
        }
    }
    
    // Show modal
    if (elements.videoModal) {
        elements.videoModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function setupLocalVideoControls() {
    const videoPlayer = document.getElementById('localVideoPlayer');
    if (!videoPlayer) return;
    
    const playIcon = document.getElementById('playIcon');
    if (playIcon) {
        videoPlayer.addEventListener('play', () => {
            playIcon.className = 'fas fa-pause';
        });
        
        videoPlayer.addEventListener('pause', () => {
            playIcon.className = 'fas fa-play';
        });
    }
}

// GLOBAL FUNCTIONS untuk local video controls
window.togglePlayLocal = function() {
    const videoPlayer = document.getElementById('localVideoPlayer');
    if (!videoPlayer) return;
    
    if (videoPlayer.paused) {
        videoPlayer.play();
    } else {
        videoPlayer.pause();
    }
};

window.setLocalVolume = function(volume) {
    const videoPlayer = document.getElementById('localVideoPlayer');
    if (videoPlayer) {
        videoPlayer.volume = volume;
    }
};

window.toggleFullscreenLocal = function() {
    const videoPlayer = document.getElementById('localVideoPlayer');
    if (!videoPlayer) return;
    
    if (!document.fullscreenElement) {
        if (videoPlayer.requestFullscreen) {
            videoPlayer.requestFullscreen();
        } else if (videoPlayer.webkitRequestFullscreen) {
            videoPlayer.webkitRequestFullscreen();
        } else if (videoPlayer.msRequestFullscreen) {
            videoPlayer.msRequestFullscreen();
        }
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    }
};

function closeVideoModal() {
    // Pause semua video/audio sebelum close
    const videoPlayers = elements.videoContainer.querySelectorAll('video, iframe');
    videoPlayers.forEach(player => {
        if (player.tagName === 'VIDEO') {
            player.pause();
            player.currentTime = 0;
        } else if (player.tagName === 'IFRAME') {
            // Untuk iframe, set src ke blank
            player.src = '';
        }
    });
    
    // Hide modal
    if (elements.videoModal) {
        elements.videoModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
    
    // Reset modal content setelah animasi
    setTimeout(() => {
        if (elements.videoContainer) {
            elements.videoContainer.innerHTML = '';
        }
        
        if (elements.modalTitle) elements.modalTitle.textContent = 'Video Title';
        if (elements.modalDesc) elements.modalDesc.textContent = 'Video description will appear here.';
        if (elements.modalPlatform) {
            elements.modalPlatform.textContent = 'YouTube';
            elements.modalPlatform.className = 'platform-badge youtube';
        }
        if (elements.modalDuration) elements.modalDuration.textContent = '0:00';
        
        if (elements.modalTags) {
            elements.modalTags.innerHTML = '';
            elements.modalTags.style.display = 'none';
        }
    }, 300);
}

// ===== LOAD MORE FUNCTIONALITY =====
async function loadMoreVideos(type) {
    if (isLoading || allVideosLoaded[type]) return;
    
    const button = type === 'long' ? elements.loadMoreLong : elements.loadMoreShort;
    const grid = type === 'long' ? elements.longGrid : elements.shortGrid;
    const videos = videoDatabase.filter(video => video.type === type);
    
    const currentCount = grid.querySelectorAll('.video-item:not(.loading-placeholder)').length;
    const totalVideos = videos.length;
    const nextPage = currentPage[type] + 1;
    const startIndex = (nextPage - 1) * config.videosPerPage;
    
    if (startIndex >= totalVideos) {
        allVideosLoaded[type] = true;
        if (button) {
            button.innerHTML = '<i class="fas fa-check-circle"></i> All Videos Loaded';
            button.disabled = true;
        }
        return;
    }
    
    // Show loading state
    if (button) {
        const originalText = button.innerHTML;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
        button.disabled = true;
        isLoading = true;
        
        // Simulate loading dengan async
        setTimeout(async () => {
            await displayVideos(type, startIndex, config.videosPerPage);
            currentPage[type] = nextPage;
            
            // Reset button
            button.innerHTML = originalText;
            button.disabled = false;
            isLoading = false;
            
            // Check if all loaded
            const newCurrentCount = grid.querySelectorAll('.video-item:not(.loading-placeholder)').length;
            if (newCurrentCount >= totalVideos) {
                allVideosLoaded[type] = true;
                button.innerHTML = '<i class="fas fa-check-circle"></i> All Videos Loaded';
                button.disabled = true;
            }
        }, 800);
    }
}

function updateLoadMoreButtons() {
    const longVideos = videoDatabase.filter(video => video.type === 'long');
    const shortVideos = videoDatabase.filter(video => video.type === 'short');
    
    // Long videos
    if (elements.longLoadMoreContainer && longVideos.length > config.initialDisplayCount) {
        elements.longLoadMoreContainer.classList.add('show');
        
        const currentCount = elements.longGrid.querySelectorAll('.video-item:not(.loading-placeholder)').length;
        if (currentCount >= longVideos.length) {
            elements.loadMoreLong.innerHTML = '<i class="fas fa-check-circle"></i> All Videos Loaded';
            elements.loadMoreLong.disabled = true;
            allVideosLoaded.long = true;
        }
    }
    
    // Short videos
    if (elements.shortLoadMoreContainer && shortVideos.length > config.initialDisplayCount) {
        elements.shortLoadMoreContainer.classList.add('show');
        
        const currentCount = elements.shortGrid.querySelectorAll('.video-item:not(.loading-placeholder)').length;
        if (currentCount >= shortVideos.length) {
            elements.loadMoreShort.innerHTML = '<i class="fas fa-check-circle"></i> All Videos Loaded';
            elements.loadMoreShort.disabled = true;
            allVideosLoaded.short = true;
        }
    }
}

// ===== BACK TO TOP =====
function toggleBackToTopButton() {
    if (!elements.backToTop) return;
    
    if (window.scrollY > 300) {
        elements.backToTop.classList.add('visible');
    } else {
        elements.backToTop.classList.remove('visible');
    }
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// ===== UTILITY FUNCTIONS =====
// Make functions available globally untuk debugging
if (typeof window !== 'undefined') {
    window.portfolio = {
        videoDatabase,
        reloadVideos: async () => {
            if (elements.longGrid) elements.longGrid.innerHTML = '';
            if (elements.shortGrid) elements.shortGrid.innerHTML = '';
            currentPage = { long: 1, short: 1 };
            allVideosLoaded = { long: false, short: false };
            localVideoThumbnails.clear(); // Clear thumbnail cache
            await loadVideos();
        },
        addVideo: async (video) => {
            if (video && video.url && video.title) {
                videoDatabase.push(video);
                await window.portfolio.reloadVideos();
            }
        },
        // Helper untuk test video lokal
        testLocalVideo: function(videoPath) {
            const testVideo = {
                url: videoPath,
                title: "Test Local Video",
                description: "Testing local video playback",
                duration: "1:00",
                category: "Test",
                year: new Date().getFullYear().toString(),
                tags: ["test", "local"],
                type: "long"
            };
            this.addVideo(testVideo);
        }
    };
}

// Initialize animations
setTimeout(() => {
    document.querySelectorAll('.video-item').forEach((item, index) => {
        setTimeout(() => {
            item.classList.add('visible');
        }, index * 50);
    });
}, 100);