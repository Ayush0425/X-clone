document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const postsContainer = document.getElementById('posts-container');
    const postInput = document.getElementById('post-input');
    const postSubmitBtn = document.getElementById('post-submit-btn');
    const searchInput = document.getElementById('search-input');
    
    const tabForYou = document.getElementById('tab-for-you');
    const tabFollowing = document.getElementById('tab-following');
    const tabIndicatorForYou = document.getElementById('tab-indicator-for-you');
    const tabIndicatorFollowing = document.getElementById('tab-indicator-following');

    let currentTab = 'foryou'; // 'foryou' or 'following'

    // ==========================================
    // 1. Textarea Auto-expand & Submit Validation
    // ==========================================
    postInput.addEventListener('input', () => {
        // Auto-expand height
        postInput.style.height = 'auto';
        postInput.style.height = (postInput.scrollHeight) + 'px';

        // Enable/Disable submit button
        const text = postInput.value.trim();
        if (text.length > 0) {
            postSubmitBtn.removeAttribute('disabled');
        } else {
            postSubmitBtn.setAttribute('disabled', 'true');
        }
    });

    // ==========================================
    // 2. Tab Switching logic
    // ==========================================
    function switchTab(tab) {
        currentTab = tab;
        if (tab === 'foryou') {
            // Update Active styling for tabs
            tabForYou.classList.remove('text-zinc-500');
            tabForYou.classList.add('text-white');
            tabFollowing.classList.remove('text-white');
            tabFollowing.classList.add('text-zinc-500');
            
            tabIndicatorForYou.classList.remove('hidden');
            tabIndicatorFollowing.classList.add('hidden');
        } else {
            tabForYou.classList.remove('text-white');
            tabForYou.classList.add('text-zinc-500');
            tabFollowing.classList.remove('text-zinc-500');
            tabFollowing.classList.add('text-white');
            
            tabIndicatorForYou.classList.add('hidden');
            tabIndicatorFollowing.classList.remove('hidden');
        }
        
        // Filter feed posts based on active tab and search query
        filterPosts();
    }

    tabForYou.addEventListener('click', () => switchTab('foryou'));
    tabFollowing.addEventListener('click', () => switchTab('following'));

    // ==========================================
    // 3. Create new Post (Tweet)
    // ==========================================
    function createPost(text) {
        const postId = Date.now();
        const postElement = document.createElement('div');
        postElement.className = 'post p-4 hover:bg-zinc-900/10 transition duration-200 cursor-pointer opacity-0 scale-95 transform duration-300';
        postElement.setAttribute('data-post-id', postId);
        postElement.setAttribute('data-feed', 'all'); // Visible in both feeds

        postElement.innerHTML = `
            <div class="flex gap-3">
                <img class="w-10 h-10 rounded-full flex-shrink-0 hover:opacity-95" src="https://pbs.twimg.com/profile_images/1522060025854066688/IZs_lylH_bigger.png" alt="User Avatar">
                <div class="flex-1">
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="font-bold text-white hover:underline">Haris Ali Khan</span>
                        <span class="text-zinc-500">@CodeWithHarry · Just now</span>
                    </div>
                    <div class="text-zinc-100 mt-1 text-[15px] leading-normal whitespace-pre-line">${escapeHTML(text)}</div>
                    <div class="flex justify-between max-w-md text-zinc-500 mt-3 text-sm">
                        <button class="action-btn hover:text-[#1d9bf0] flex items-center gap-1.5 group transition-colors">
                            <span class="material-symbols-outlined text-[19px] p-2 rounded-full group-hover:bg-[#1d9bf0]/10 transition-colors">chat_bubble</span>
                            <span>0</span>
                        </button>
                        <button class="action-btn btn-retweet hover:text-[#00ba7c] flex items-center gap-1.5 group transition-colors">
                            <span class="material-symbols-outlined text-[19px] p-2 rounded-full group-hover:bg-[#00ba7c]/10 transition-colors">repeat</span>
                            <span class="count-retweet">0</span>
                        </button>
                        <button class="action-btn btn-like hover:text-[#f91880] flex items-center gap-1.5 group transition-colors">
                            <span class="material-symbols-outlined text-[19px] p-2 rounded-full group-hover:bg-[#f91880]/10 transition-colors">favorite</span>
                            <span class="count-like">0</span>
                        </button>
                        <button class="action-btn hover:text-[#1d9bf0] flex items-center gap-1.5 group transition-colors">
                            <span class="material-symbols-outlined text-[19px] p-2 rounded-full group-hover:bg-[#1d9bf0]/10 transition-colors">bar_chart</span>
                            <span>1</span>
                        </button>
                        <button class="action-btn btn-bookmark hover:text-[#1d9bf0] flex items-center group transition-colors">
                            <span class="material-symbols-outlined text-[19px] p-2 rounded-full group-hover:bg-[#1d9bf0]/10 transition-colors">bookmark</span>
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Prepend to feed and animate entrance
        postsContainer.insertBefore(postElement, postsContainer.firstChild);
        
        // Trigger reflow for animations
        setTimeout(() => {
            postElement.classList.remove('opacity-0', 'scale-95');
            postElement.classList.add('opacity-100', 'scale-100');
        }, 10);
    }

    // Submit post event
    postSubmitBtn.addEventListener('click', () => {
        const text = postInput.value.trim();
        if (text) {
            createPost(text);
            postInput.value = '';
            postInput.style.height = 'auto';
            postSubmitBtn.setAttribute('disabled', 'true');
        }
    });

    // Helper to prevent script injection (XSS)
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // ==========================================
    // 4. Feed Filtering (Tab + Search Query)
    // ==========================================
    function filterPosts() {
        const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
        const posts = postsContainer.querySelectorAll('.post');

        posts.forEach(post => {
            const feedType = post.getAttribute('data-feed');
            const postText = post.innerText.toLowerCase();

            // Match tab filter
            const matchesTab = (feedType === 'all' || feedType === currentTab);
            
            // Match search filter
            const matchesQuery = postText.includes(query);

            if (matchesTab && matchesQuery) {
                post.style.display = 'block';
            } else {
                post.style.display = 'none';
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', filterPosts);
    }

    // ==========================================
    // 5. Event Delegation for Post Actions
    // ==========================================
    postsContainer.addEventListener('click', (event) => {
        // Find nearest action button
        const targetBtn = event.target.closest('.action-btn');
        if (!targetBtn) return;

        // Prevent navigation if inside link/post wrapper
        event.stopPropagation();
        event.preventDefault();

        // Check button type
        if (targetBtn.classList.contains('btn-like')) {
            toggleLike(targetBtn);
        } else if (targetBtn.classList.contains('btn-retweet')) {
            toggleRetweet(targetBtn);
        } else if (targetBtn.classList.contains('btn-bookmark')) {
            toggleBookmark(targetBtn);
        }
    });

    // Toggle Like button status
    function toggleLike(btn) {
        const countSpan = btn.querySelector('.count-like');
        const iconSpan = btn.querySelector('.material-symbols-outlined');
        
        let count = parseCount(countSpan.textContent);
        const isActive = btn.classList.contains('text-pink-500');

        if (isActive) {
            btn.classList.remove('text-pink-500');
            iconSpan.style.fontVariationSettings = "'FILL' 0, 'wght' 400";
            count--;
        } else {
            btn.classList.add('text-pink-500');
            iconSpan.style.fontVariationSettings = "'FILL' 1, 'wght' 500";
            count++;
            
            // Micro-animation bounce on click
            iconSpan.classList.add('scale-125');
            setTimeout(() => iconSpan.classList.remove('scale-125'), 150);
        }
        
        countSpan.textContent = formatCount(count);
    }

    // Toggle Retweet button status
    function toggleRetweet(btn) {
        const countSpan = btn.querySelector('.count-retweet');
        const iconSpan = btn.querySelector('.material-symbols-outlined');
        
        let count = parseCount(countSpan.textContent);
        const isActive = btn.classList.contains('text-[#00ba7c]');

        if (isActive) {
            btn.classList.remove('text-[#00ba7c]');
            iconSpan.classList.remove('font-bold');
            count--;
        } else {
            btn.classList.add('text-[#00ba7c]');
            iconSpan.classList.add('font-bold');
            count++;
        }
        
        countSpan.textContent = formatCount(count);
    }

    // Toggle Bookmark button status
    function toggleBookmark(btn) {
        const iconSpan = btn.querySelector('.material-symbols-outlined');
        const isActive = btn.classList.contains('text-[#1d9bf0]');

        if (isActive) {
            btn.classList.remove('text-[#1d9bf0]');
            iconSpan.style.fontVariationSettings = "'FILL' 0, 'wght' 400";
        } else {
            btn.classList.add('text-[#1d9bf0]');
            iconSpan.style.fontVariationSettings = "'FILL' 1, 'wght' 500";
            
            iconSpan.classList.add('scale-125');
            setTimeout(() => iconSpan.classList.remove('scale-125'), 150);
        }
    }

    // Parse counts like "1.1k", "120.4k", "5" to pure numbers
    function parseCount(text) {
        text = text.trim().toLowerCase();
        if (text.endsWith('k')) {
            return parseFloat(text) * 1000;
        } else if (text.endsWith('m')) {
            return parseFloat(text) * 1000000;
        }
        return parseInt(text) || 0;
    }

    // Format counts back into readable strings (e.g. 120500 -> "120.5k")
    function formatCount(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
        }
        return num.toString();
    }

    // ==========================================
    // 6. Who to Follow / Sidebar Follow Buttons
    // ==========================================
    document.body.addEventListener('click', (event) => {
        const followBtn = event.target.closest('.follow-btn');
        if (!followBtn) return;

        event.preventDefault();
        event.stopPropagation();

        const isFollowing = followBtn.classList.contains('bg-transparent');

        if (isFollowing) {
            // Unfollow
            followBtn.classList.remove('bg-transparent', 'border', 'border-zinc-700', 'text-white', 'hover:bg-red-500/10', 'hover:border-red-600', 'hover:text-red-500');
            followBtn.classList.add('bg-white', 'text-black', 'hover:bg-zinc-200');
            followBtn.textContent = 'Follow';
        } else {
            // Follow
            followBtn.classList.remove('bg-white', 'text-black', 'hover:bg-zinc-200');
            followBtn.classList.add('bg-transparent', 'border', 'border-zinc-700', 'text-white', 'hover:bg-red-500/10', 'hover:border-red-600', 'hover:text-red-500');
            followBtn.textContent = 'Following';
        }
    });

    // Hover effect on Followed buttons
    document.body.addEventListener('mouseover', (event) => {
        const followBtn = event.target.closest('.follow-btn');
        if (!followBtn || !followBtn.classList.contains('bg-transparent')) return;
        followBtn.textContent = 'Unfollow';
    });

    document.body.addEventListener('mouseout', (event) => {
        const followBtn = event.target.closest('.follow-btn');
        if (!followBtn || !followBtn.classList.contains('bg-transparent')) return;
        followBtn.textContent = 'Following';
    });
    
    // Set initial display
    switchTab('foryou');
});
