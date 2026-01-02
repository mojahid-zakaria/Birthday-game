class InputHandler {
    constructor() {
        this.keys = new Set();

        // Action -> [Key Codes]
        this.bindings = {
            up: ['ArrowUp', 'KeyW'],
            down: ['ArrowDown', 'KeyS'],
            left: ['ArrowLeft', 'KeyA'],
            right: ['ArrowRight', 'KeyD'],
            shoot: ['Space']
        };

        window.addEventListener('keydown', (e) => {
            if (this.isValidKey(e.code)) {
                this.keys.add(e.code);
            }
        });

        window.addEventListener('keyup', (e) => {
            if (this.isValidKey(e.code)) {
                this.keys.delete(e.code);
            }
        });

        // Touch Support
        this.setupTouch();
    }

    setupTouch() {
        const touchBtns = document.querySelectorAll('.touch-btn');
        touchBtns.forEach(btn => {
            const action = btn.dataset.action;

            // Handle Touch Start (Press)
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault(); // Prevent scroll/zoom
                this.setTouchAction(action, true);
            }, { passive: false });

            // Handle Touch End (Release)
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.setTouchAction(action, false);
            }, { passive: false });

            // Mouse fallbacks for testing on desktop
            btn.addEventListener('mousedown', (e) => {
                this.setTouchAction(action, true);
            });
            btn.addEventListener('mouseup', (e) => {
                this.setTouchAction(action, false);
            });
            btn.addEventListener('mouseleave', (e) => {
                this.setTouchAction(action, false);
            });
        });
    }

    setTouchAction(action, isActive) {
        // Find keys associated with this action
        const keysForAction = this.bindings[action] || [];
        keysForAction.forEach(key => {
            if (isActive) this.keys.add(key);
            else this.keys.delete(key);
        });
    }

    isValidKey(code) {
        // Check if key is in any binding
        return Object.values(this.bindings).flat().includes(code);
    }

    has(action) {
        // action e.g. 'up', 'shoot'
        const boundKeys = this.bindings[action];
        if (!boundKeys) return false;
        return boundKeys.some(key => this.keys.has(key));
    }

    rebind(action, newKey) {
        if (this.bindings[action]) {
            // Replace primary binding or just set it? 
            // Let's set it as the only binding for simplicity in UI showing 1 key
            this.bindings[action] = [newKey];
        }
    }

    getBinding(action) {
        return this.bindings[action][0];
    }
}
