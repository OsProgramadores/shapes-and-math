let canvasContainer = null;
let div = null;  // Declare the div variable
let resizeObserver = null;
let resizeTimeout;
let resizeListeners = new Set();

/**
 * Subscribe to canvas resize events with logical dimensions and DPR
 * @param {Function} callback - Called with { width, height, dpr }
 * @returns {Function} Unsubscribe function
 */
export function onCanvasResize(callback) {
    if (typeof callback === 'function') {
        resizeListeners.add(callback);
    }
    return () => resizeListeners.delete(callback);
}

/**
 * Loads or reloads a canvas in the specified container
 * @param {string} id - The ID of the container element
 * @returns {HTMLCanvasElement | null} The created canvas element or null if container not found
 */
export function loadCanvas(id) {
    try {
        // Save container id on first load
        canvasContainer = id;
        
        // Get container element
        const container = document.getElementById(id);
        if (!container) {
            console.error(`Container with id "${id}" not found`);
            return null;
        }
        
        // Store reference to container
        div = container;
        
        // Remove any existing canvas
        container.innerHTML = '';
        
        // Create and append a new canvas
        const canvas = document.createElement('canvas');
        canvas.id = 'main-canvas';
        container.appendChild(canvas);
        updateCanvasSize(canvas);
        
        // Set up responsive resizing
        setupResizeObserver(container, canvas);
        window.removeEventListener('resize', onWindowResize);
        window.addEventListener('resize', onWindowResize);
        
        return canvas;
    } catch (error) {
        console.error('Error in loadCanvas:', error);
        return null;
    }
}

/**
 * Updates the canvas size based on its container with HiDPI (devicePixelRatio) support
 * @param {HTMLCanvasElement} canvas - The canvas element to resize
 */
function updateCanvasSize(canvas) {
    if (!canvas || !canvas.parentElement) return;
    
    const container = canvas.parentElement;
    const rect = container.getBoundingClientRect();
    const logicalWidth = Math.max(1, Math.round(rect.width));
    const logicalHeight = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    
    // Set backing store size for sharp HiDPI rendering
    canvas.width = Math.round(logicalWidth * dpr);
    canvas.height = Math.round(logicalHeight * dpr);
    canvas.style.width = `${logicalWidth}px`;
    canvas.style.height = `${logicalHeight}px`;

    // Store logical dimensions for drawing coordinates and HUD display
    if (canvas.dataset) {
        canvas.dataset.logicalWidth = String(logicalWidth);
        canvas.dataset.logicalHeight = String(logicalHeight);
        canvas.dataset.dpr = String(dpr);
    }

    // Scale 2D context so all drawing code operates in logical CSS pixels
    const ctx = canvas.getContext('2d');
    if (ctx && typeof ctx.setTransform === 'function') {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeListeners.forEach((cb) => {
        try {
            cb({ width: logicalWidth, height: logicalHeight, dpr });
        } catch (err) {
            console.error('Error in canvas resize listener:', err);
        }
    });
}

/**
 * Sets up a ResizeObserver to handle container resizing
 * @param {HTMLElement} container - The container element
 * @param {HTMLCanvasElement} canvas - The canvas element to resize
 */
function setupResizeObserver(container, canvas) {
    // Clean up previous observer if it exists
    if (resizeObserver) {
        resizeObserver.disconnect();
    }
    
    // Create new observer
    resizeObserver = new ResizeObserver(entries => {
        for (let entry of entries) {
            if (entry.target === container) {
                updateCanvasSize(canvas);
            }
        }
    });
    
    // Start observing the container
    resizeObserver.observe(container);
}

// Handle window resize as a fallback
const handleResize = () => {
    if (div) {
        const canvas = document.getElementById('main-canvas');
        if (canvas) {
            updateCanvasSize(canvas);
        }
    }
};

const onWindowResize = () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(handleResize, 100);
};

// Cleanup function to remove event listeners
export function cleanup() {
    if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
    }
    window.removeEventListener('resize', onWindowResize);
    clearTimeout(resizeTimeout);
    div = null;
    canvasContainer = null;
}
