// --- PERSISTENCE ---
const STORAGE_KEY = 'SURVIVAL_3D_DATA';

const loadData = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        try {
            return JSON.parse(saved);
        } catch (e) {
            console.error("Data load failed", e);
        }
    }
    return null;
};

const saveData = () => {
    const dataToSave = {
        users: STATE.users,
        applications: STATE.applications
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
};

const savedState = loadData();

// State Management
const STATE = {
    currentUser: null,
    users: savedState ? savedState.users : [
        {
            username: 'ree1203fdsa',
            password: '관리자',
            coins: 999999999,
            diamonds: 999999999,
            wood: 0,
            treasures: 0,
            role: 'admin'
        },
        {
            username: 'test',
            password: '123',
            phone: '010-1234-5678',
            coins: 1000,
            diamonds: 10,
            wood: 0,
            treasures: 0,
            role: 'user'
        }
    ],
    applications: savedState ? savedState.applications : [],
    threeScene: null
};

// --- DATA SANITY CHECK (Master Recovery) ---
const forceMasterAdmin = () => {
    const master = STATE.users.find(u => u.username === 'ree1203fdsa');
    if (master) {
        master.role = 'admin';
        // Also ensure master has coins for testing if needed, though they are usually infinite
    } else {
        // If master is missing for some reason, recreate it
        STATE.users.unshift({
            username: 'ree1203fdsa',
            password: '관리자',
            coins: 999999999,
            diamonds: 999999999,
            wood: 0,
            treasures: 0,
            role: 'admin'
        });
    }
    saveData();
};
forceMasterAdmin();

// --- UTILS & UI ---
const showToast = (message, type = 'info') => {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;

    setTimeout(() => {
        toast.className = 'toast hidden';
    }, 3000);
};

const showScreen = (screenId) => {
    // Hide all screens except the target
    document.querySelectorAll('.screen').forEach(el => {
        if (el.id !== screenId) {
            el.classList.remove('active');
            setTimeout(() => {
                if (!el.classList.contains('active')) {
                    el.classList.add('hidden'); // Wait for fade out
                }
            }, 500);
        }
    });

    // Show target screen
    const target = document.getElementById(screenId);
    target.classList.remove('hidden');
    // small delay to allow display:block to apply before animating opacity
    setTimeout(() => target.classList.add('active'), 10);
};

const updateUI = () => {
    if (!STATE.currentUser) return;

    // Top bar
    document.getElementById('current-username').textContent = STATE.currentUser.username;

    // Resource UI
    const isAD = STATE.currentUser.role === 'admin';
    document.getElementById('coin-amount').textContent = isAD ? '무제한' : STATE.currentUser.coins.toLocaleString();
    document.getElementById('diamond-amount').textContent = isAD ? '무제한' : STATE.currentUser.diamonds.toLocaleString();

    // Shop UI
    const shopCoinEls = document.querySelectorAll('.shop-coin-amount');
    const shopDiamondEls = document.querySelectorAll('.shop-diamond-amount');
    shopCoinEls.forEach(el => el.textContent = isAD ? '무제한' : STATE.currentUser.coins.toLocaleString());
    shopDiamondEls.forEach(el => el.textContent = isAD ? '무제한' : STATE.currentUser.diamonds.toLocaleString());

    // Inventory UI
    const woodCountEl = document.getElementById('inv-wood-count');
    if (woodCountEl) {
        woodCountEl.textContent = isAD ? '무제한' : (STATE.currentUser.wood || 0).toLocaleString();
    }

    // Admin Button Visibility
    const adminBtn = document.getElementById('btn-admin');
    const supportBtn = document.getElementById('btn-support');

    if (STATE.currentUser.role === 'admin') {
        adminBtn.classList.remove('hidden');
        if (supportBtn) supportBtn.classList.add('hidden');
    } else {
        adminBtn.classList.add('hidden');
        if (supportBtn) supportBtn.classList.remove('hidden');
    }
};

// --- AUTHENTICATION ---
document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const userIn = document.getElementById('username').value.trim();
    const passIn = document.getElementById('password').value.trim();

    const foundUser = STATE.users.find(u => u.username === userIn && u.password === passIn);

    if (foundUser) {
        // Recovery: Force master user to be admin
        if (foundUser.username === 'ree1203fdsa') {
            foundUser.role = 'admin';
            saveData();
        }
        STATE.currentUser = foundUser;
        showToast(`환영합니다, ${foundUser.username}님!`, 'success');
        updateUI();
        showScreen('menu-screen');
    } else {
        showToast('아이디 또는 비밀번호가 잘못되었습니다.', 'error');
    }
});

document.getElementById('btn-signup').addEventListener('click', () => {
    showScreen('signup-screen');
});

document.getElementById('signup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const userIn = document.getElementById('reg-username').value.trim();
    const passIn = document.getElementById('reg-password').value.trim();
    const phoneIn = document.getElementById('reg-phone').value.trim();

    if (!userIn || !passIn || !phoneIn) {
        showToast('모든 정보를 입력해주세요.', 'error');
        return;
    }

    if (STATE.users.find(u => u.username === userIn)) {
        showToast('이미 존재하는 아이디입니다.', 'error');
        return;
    }

    const newUser = {
        username: userIn,
        password: passIn,
        phone: phoneIn,
        coins: 1000, // 시작 코인
        diamonds: 10, // 시작 다이아
        wood: 0,
        role: 'user'
    };

    STATE.users.push(newUser);
    STATE.currentUser = newUser;
    saveData();
    showToast('회원가입 완료! 환영합니다.', 'success');
    updateUI();
    showScreen('menu-screen');

    // Clear inputs
    document.getElementById('reg-username').value = '';
    document.getElementById('reg-password').value = '';
    document.getElementById('reg-phone').value = '';
});

document.getElementById('btn-logout').addEventListener('click', () => {
    STATE.currentUser = null;
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    showScreen('login-screen');
    showToast('로그아웃 되었습니다.', 'info');
});

// Toggle password visibility
document.getElementById('toggle-password').addEventListener('click', () => {
    const pwdInput = document.getElementById('password');
    const toggleBtn = document.getElementById('toggle-password');
    if (pwdInput.type === 'password') {
        pwdInput.type = 'text';
        toggleBtn.textContent = '🔒';
    } else {
        pwdInput.type = 'password';
        toggleBtn.textContent = '👁️';
    }
});

// --- MENU NAVIGATION ---
document.getElementById('btn-start-game').addEventListener('click', () => {
    showScreen('game-screen');
    init3DGame();
});

document.getElementById('btn-shop').addEventListener('click', () => {
    showScreen('shop-screen');
});

document.getElementById('btn-support').addEventListener('click', () => {
    showScreen('apply-screen');
});

document.getElementById('btn-mypage').addEventListener('click', () => {
    renderMyPage();
    showScreen('mypage-screen');
});

const syncDataFromStorage = () => {
    const saved = loadData();
    if (saved) {
        STATE.users = saved.users;
        STATE.applications = saved.applications;

        // Update currentUser reference if they are in the new users list
        if (STATE.currentUser) {
            const updatedUser = STATE.users.find(u => u.username === STATE.currentUser.username);
            if (updatedUser) STATE.currentUser = updatedUser;
        }
    }
};

document.getElementById('btn-admin').addEventListener('click', () => {
    if (STATE.currentUser.role === 'admin') {
        syncDataFromStorage(); // 최신 데이터로 동기화
        showScreen('admin-screen');
        renderAdminUserList();
        renderAdminApplicationList();
    }
});

// --- APPLICATION LOGIC ---
document.getElementById('apply-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const reason = document.getElementById('apply-reason').value.trim();

    if (STATE.applications.find(a => a.username === STATE.currentUser.username && a.status === 'pending')) {
        showToast('이미 심사 중인 지원서가 있습니다.', 'error');
        return;
    }

    STATE.applications.push({
        username: STATE.currentUser.username,
        reason: reason,
        status: 'pending',
        timestamp: new Date().toLocaleString()
    });

    saveData();
    showToast('지원서가 제출되었습니다!', 'success');
    document.getElementById('apply-reason').value = '';
    showScreen('menu-screen');
});

// --- SHOP LOGIC ---
const app = {
    showScreen,

    buyItem: (itemType, cost) => {
        if (STATE.currentUser.coins >= cost) {
            STATE.currentUser.coins -= cost;
            if (itemType === 'treasure') {
                STATE.currentUser.treasures = (STATE.currentUser.treasures || 0) + 1;
                showToast('보물 상자를 구매했습니다! 내 정보에서 확인하세요.', 'success');
            }
            updateUI();
            saveData();
        } else {
            showToast('코인이 부족합니다.', 'error');
        }
    },

    exchangeCoins: (amount) => {
        if (STATE.currentUser.coins >= amount) {
            STATE.currentUser.coins -= amount;
            STATE.currentUser.diamonds += (amount * 2);
            showToast(`코인 ${amount}개를 다이아몬드 ${amount * 2}개로 교환했습니다.`, 'success');
            updateUI();
            saveData();
        } else {
            showToast('교환할 코인이 부족합니다.', 'error');
        }
    },

    buyLuckyBox: (type, cost) => {
        if (STATE.currentUser.coins >= cost) {
            STATE.currentUser.coins -= cost;

            // Random reward logic
            let rewardType = Math.random() > 0.5 ? 'coins' : 'diamonds';
            let rewardAmount = 0;

            if (type === 'small') {
                rewardAmount = Math.floor(Math.random() * 300);
            } else if (type === 'medium') {
                rewardAmount = Math.floor(Math.random() * 3000);
            } else if (type === 'large') {
                rewardAmount = Math.floor(Math.random() * 50000);
                rewardType = 'diamonds'; // Large box always gives diamonds
            }

            STATE.currentUser[rewardType] += rewardAmount;

            let symbol = rewardType === 'coins' ? '🪙' : '💎';
            showToast(`행운 돈상자 열림! ${rewardAmount} ${symbol} 획득!`, 'success');
            updateUI();
            saveData();
        } else {
            showToast('코인이 부족합니다.', 'error');
        }
    },

    // --- ADMIN LOGIC ---
    deleteUser: (index) => {
        if (STATE.currentUser.role !== 'admin') return;

        const userToDel = STATE.users[index];
        const isMaster = STATE.currentUser.username === 'ree1203fdsa';

        // Cannot delete self
        if (userToDel.username === STATE.currentUser.username) {
            showToast('자신의 계정은 삭제할 수 없습니다.', 'error');
            return;
        }

        // Only master can delete other admins
        if (userToDel.role === 'admin' && !isMaster) {
            showToast('일반 관리자는 다른 관리자를 삭제할 수 없습니다.', 'error');
            return;
        }

        STATE.users.splice(index, 1);
        saveData();
        showToast('유저가 삭제되었습니다.', 'success');
        renderAdminUserList();
    },

    changeUserRole: (index, newRole) => {
        if (STATE.currentUser.role !== 'admin') return;

        const targetUser = STATE.users[index];
        const isMaster = STATE.currentUser.username === 'ree1203fdsa';

        // Only master can change someone else into admin or demote an admin
        if ((newRole === 'admin' || targetUser.role === 'admin') && !isMaster && targetUser.username !== STATE.currentUser.username) {
            showToast('관리자 등급 변경 권한이 없습니다.', 'error');
            renderAdminUserList(); // Reset select
            return;
        }

        targetUser.role = newRole;
        saveData();
        showToast(`${targetUser.username}님의 계급이 ${newRole.toUpperCase()}로 변경되었습니다.`, 'success');

        renderAdminUserList();
        updateUI(); // 만약 본인의 등급을 바꿨을 때 UI 갱신을 위해
    },

    exitGame: () => {
        if (STATE.threeScene) {
            // Clean up 3D scene completely if needed, or simply pause
            cancelAnimationFrame(STATE.threeScene.animationId);
            document.getElementById('game-screen').removeChild(STATE.threeScene.canvas);
            STATE.threeScene = null;
        }
        showScreen('menu-screen');
    },

    approveApplication: (index) => {
        const app = STATE.applications[index];
        const user = STATE.users.find(u => u.username === app.username);
        if (user) {
            user.role = 'admin';
            app.status = 'approved';
            showToast(`${app.username}님이 관리자로 승인되었습니다.`, 'success');
            renderAdminApplicationList();
            renderAdminUserList();
            updateUI();
            saveData();
        }
    },

    rejectApplication: (index) => {
        STATE.applications[index].status = 'rejected';
        saveData();
        showToast('지원서가 거절되었습니다.', 'info');
        renderAdminApplicationList();
    },

    // --- PASSWORD CHANGE LOGIC ---
    openPwModal: (index) => {
        const user = STATE.users[index];
        const isMaster = STATE.currentUser.username === 'ree1203fdsa';

        // Only master can change other admins' password
        if (user.role === 'admin' && !isMaster && user.username !== STATE.currentUser.username) {
            showToast('다른 관리자의 비밀번호를 바꿀 권한이 없습니다.', 'error');
            return;
        }

        document.getElementById('pw-modal-target-user').textContent = `유저: ${user.username}`;
        document.getElementById('new-pw-input').value = '';
        document.getElementById('pw-modal').classList.add('show');
        document.getElementById('pw-modal').classList.remove('hidden');

        // Setup confirm button
        const confirmBtn = document.getElementById('btn-confirm-pw');
        confirmBtn.onclick = () => {
            const newPw = document.getElementById('new-pw-input').value.trim();
            if (newPw) {
                user.password = newPw;
                saveData();
                showToast(`${user.username}님의 비밀번호가 변경되었습니다.`, 'success');
                app.closePwModal();
            } else {
                showToast('비밀번호를 입력해주세요.', 'error');
            }
        };
    },

    closePwModal: () => {
        document.getElementById('pw-modal').classList.remove('show');
        setTimeout(() => {
            if (!document.getElementById('pw-modal').classList.contains('show')) {
                document.getElementById('pw-modal').classList.add('hidden');
            }
        }, 300);
    },

    openTreasure: () => {
        const user = STATE.currentUser;
        if (!user) return;
        if (user.role !== 'admin' && (!user.treasures || user.treasures <= 0)) {
            showToast('보물 상자가 없습니다.', 'error');
            return;
        }

        if (user.role !== 'admin') {
            user.treasures -= 1;
        }

        // Random Rewards: 50% coins, 50% diamonds
        const isDiamonds = Math.random() > 0.5;
        const amount = isDiamonds ? Math.floor(Math.random() * 50) + 10 : Math.floor(Math.random() * 500) + 100;
        const rewardType = isDiamonds ? 'diamonds' : 'coins';
        const symbol = isDiamonds ? '💎' : '🪙';

        user[rewardType] += amount;

        showToast(`보물 상자를 열었습니다! ${amount} ${symbol} 획득!`, 'success');
        renderMyPage();
        updateUI();
        saveData();
    }
};

const renderMyPage = () => {
    const user = STATE.currentUser;
    if (!user) return;

    const isAD = user.role === 'admin';
    document.getElementById('my-username').textContent = user.username;

    const roleBadge = document.getElementById('my-role-badge');
    roleBadge.textContent = user.role.toUpperCase();
    roleBadge.className = `badge ${user.role}`;

    document.getElementById('my-phone').textContent = user.phone || '등록되지 않음';
    document.getElementById('my-coins').textContent = isAD ? '무제한' : user.coins.toLocaleString();
    document.getElementById('my-diamonds').textContent = isAD ? '무제한' : user.diamonds.toLocaleString();
    document.getElementById('my-wood').textContent = isAD ? '무제한' : (user.wood || 0).toLocaleString();

    // Treasure display
    const treasureCount = user.treasures || 0;
    document.getElementById('my-treasures').textContent = isAD ? '무제한' : treasureCount.toLocaleString();

    const openBtn = document.getElementById('btn-open-treasure');
    if (treasureCount > 0 || isAD) {
        openBtn.classList.remove('hidden');
    } else {
        openBtn.classList.add('hidden');
    }
};

const renderAdminApplicationList = () => {
    const listEl = document.getElementById('admin-apply-list');
    listEl.innerHTML = '';

    STATE.applications.forEach((appItem, index) => {
        const row = document.createElement('div');
        row.className = 'application-list-row';

        row.innerHTML = `
            <span>${appItem.username}</span>
            <span class="reason-text" title="${appItem.reason}">${appItem.reason}</span>
            <span><span class="badge ${appItem.status}">${appItem.status}</span></span>
            <span>
                ${appItem.status === 'pending' ? `
                    <button class="btn primary" style="padding: 0.3rem 0.8rem; font-size: 0.8rem;" onclick="app.approveApplication(${index})">승인</button>
                    <button class="btn secondary" style="padding: 0.3rem 0.8rem; font-size: 0.8rem;" onclick="app.rejectApplication(${index})">거절</button>
                ` : '-'}
            </span>
        `;
        listEl.appendChild(row);
    });
};

const renderAdminUserList = () => {
    const listEl = document.getElementById('admin-user-list');
    if (!listEl) return;
    listEl.innerHTML = '';
    const isMaster = STATE.currentUser.username === 'ree1203fdsa';

    STATE.users.forEach((user, index) => {
        const row = document.createElement('div');
        row.className = 'user-list-row';

        const isTargetMaster = user.username === 'ree1203fdsa';
        const isSelf = user.username === STATE.currentUser.username;

        row.innerHTML = `
            <span>${user.username} ${isTargetMaster ? '<span class="badge admin" style="font-size: 0.6rem; padding: 0.1rem 0.3rem;">마스터</span>' : ''}</span>
            <span>${user.phone || '-'}</span>
            <span>${user.coins.toLocaleString()}</span>
            <span>${user.diamonds.toLocaleString()}</span>
            <span>
                <select class="role-select" 
                    onchange="app.changeUserRole(${index}, this.value)" 
                    ${(isTargetMaster || (!isMaster && user.role === 'admin')) ? 'disabled' : ''}>
                    <option value="user" ${user.role === 'user' ? 'selected' : ''}>유저</option>
                    <option value="vip" ${user.role === 'vip' ? 'selected' : ''}>VIP</option>
                    <option value="moderator" ${user.role === 'moderator' ? 'selected' : ''}>매니저</option>
                    <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>관리자</option>
                </select>
            </span>
            <span style="display: flex; gap: 0.5rem; justify-content: flex-start;">
                ${isSelf ?
                '<span class="badge admin">본인</span>' :
                `
                    <button class="btn primary" 
                        style="padding: 0.3rem 0.6rem; font-size: 0.75rem; background: var(--secondary-color); color: var(--bg-dark); box-shadow: none; ${(!isMaster && user.role === 'admin') ? 'opacity: 0.5; cursor: not-allowed;' : ''}" 
                        onclick="app.openPwModal(${index})">PW 변경</button>
                    <button class="btn secondary" 
                        style="padding: 0.3rem 0.6rem; font-size: 0.75rem; ${(!isMaster && user.role === 'admin') ? 'opacity: 0.5; cursor: not-allowed;' : ''}" 
                        onclick="app.deleteUser(${index})">삭제</button>
                    `
            }
            </span>
        `;
        listEl.appendChild(row);
    });
};

// --- 3D GAME LOGIC (THREE.JS) ---
function init3DGame() {
    const container = document.getElementById('game-screen');

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // Sky blue
    scene.fog = new THREE.Fog(0x87CEEB, 1, 100);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.y = 1.6; // Player height

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    container.insertBefore(renderer.domElement, document.getElementById('game-ui'));

    // Lights
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444);
    hemiLight.position.set(0, 20, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff);
    dirLight.position.set(20, 20, 20);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Ground
    const groundGeo = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshPhongMaterial({ color: 0x228B22 }); // Forest Green
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Simple procedural forest
    const treeGeo = new THREE.ConeGeometry(1, 4, 8);
    const trunkGeo = new THREE.CylinderGeometry(0.2, 0.2, 2);
    const leavesMat = new THREE.MeshPhongMaterial({ color: 0x006400 });
    const trunkMat = new THREE.MeshPhongMaterial({ color: 0x8B4513 });

    scene.userData.mineables = [];

    for (let i = 0; i < 100; i++) {
        const x = (Math.random() - 0.5) * 100;
        const z = (Math.random() - 0.5) * 100;

        // Don't spawn exactly at origin
        if (Math.abs(x) < 5 && Math.abs(z) < 5) continue;

        const treeGroup = new THREE.Group();
        treeGroup.position.set(x, 0, z);

        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.set(0, 1, 0);
        trunk.castShadow = true;
        treeGroup.add(trunk);

        const leaves = new THREE.Mesh(treeGeo, leavesMat);
        leaves.position.set(0, 3, 0);
        leaves.castShadow = true;
        treeGroup.add(leaves);

        treeGroup.userData = { isWood: true };
        scene.add(treeGroup);
        scene.userData.mineables.push(trunk, leaves); // Raycaster checks meshes
    }

    // Floating Collectible Mockup (Diamond)
    const diaGeo = new THREE.OctahedronGeometry(0.5);
    const diaMat = new THREE.MeshPhongMaterial({ color: 0x00e5ff, shininess: 100 });
    const diamond = new THREE.Mesh(diaGeo, diaMat);
    diamond.position.set(0, 2, -5);
    scene.add(diamond);

    // Basic Movement Logic
    const keys = {};
    window.addEventListener('keydown', e => keys[e.code] = true);
    window.addEventListener('keyup', e => keys[e.code] = false);

    const speed = 0.1;
    let animationId;

    function animate() {
        animationId = requestAnimationFrame(animate);

        // Simple tank controls
        if (keys['KeyW']) camera.translateZ(-speed);
        if (keys['KeyS']) camera.translateZ(speed);
        if (keys['KeyA']) camera.translateX(-speed);
        if (keys['KeyD']) camera.translateX(speed);
        if (keys['ArrowLeft']) camera.rotation.y += 0.05;
        if (keys['ArrowRight']) camera.rotation.y -= 0.05;

        // Keep camera above ground
        if (camera.position.y < 1.6) camera.position.y = 1.6;

        // Animate Collectible
        diamond.rotation.y += 0.02;
        diamond.position.y = 2 + Math.sin(Date.now() * 0.003) * 0.5;

        renderer.render(scene, camera);
    }

    animate();

    // Raycaster for Attacking / Mining
    const raycaster = new THREE.Raycaster();
    const centerVec = new THREE.Vector2(0, 0); // screen center
    const crosshair = document.querySelector('.crosshair');

    window.addEventListener('mousedown', (e) => {
        if (!STATE.threeScene || document.getElementById('game-screen').classList.contains('hidden')) return;

        // Play crosshair animation
        crosshair.classList.add('active');
        setTimeout(() => crosshair.classList.remove('active'), 100);

        raycaster.setFromCamera(centerVec, camera);

        // Check intersection with mineables
        const intersects = raycaster.intersectObjects(scene.userData.mineables);

        if (intersects.length > 0) {
            // we hit a mesh, get its parent group (the tree)
            const target = intersects[0].object.parent;

            if (target && target.userData && target.userData.isWood) {
                // Remove from scene correctly
                scene.remove(target);

                // Remove its children from the mineables array
                scene.userData.mineables = scene.userData.mineables.filter(m => m.parent !== target);

                // Give player wood
                if (STATE.currentUser.wood === undefined) STATE.currentUser.wood = 0;
                STATE.currentUser.wood += 1;
                updateUI();
                saveData();

                showToast('나무(+1) 획득!', 'info');
            }
        }
    });

    // Handle Window Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Save to state to allow cleanup
    STATE.threeScene = {
        scene,
        camera,
        renderer,
        canvas: renderer.domElement,
        animationId
    };
}

// Initial Setup
setTimeout(() => {
    // Show login screen by default on load
    document.getElementById('login-screen').classList.add('active');
    document.getElementById('login-screen').classList.remove('hidden');
}, 100);
