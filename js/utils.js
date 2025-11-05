// Utility functions for MinPic

class MinPicUtils {
    // File utilities
    static formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    static getFileExtension(filename) {
        return filename.slice((filename.lastIndexOf(".") - 1 >>> 0) + 2);
    }

    static isValidImageFile(file) {
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif'];
        return validTypes.includes(file.type);
    }

    static generateFileName(originalName, suffix = '') {
        const name = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
        const extension = originalName.substring(originalName.lastIndexOf('.'));
        return `${name}${suffix}${extension}`;
    }

    // Download utilities
    static downloadFile(dataUrl, filename) {
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    static downloadAllFiles(results, prefix = 'minpic') {
        results.forEach((result, index) => {
            if (result.result && !result.error) {
                const filename = this.generateFileName(
                    result.file.name,
                    `_${prefix}_${index + 1}`
                );
                this.downloadFile(result.result.dataUrl, filename);
            }
        });
    }

    // Image utilities
    static loadImage(url) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = url;
        });
    }

    static getImageDimensions(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    resolve({
                        width: img.width,
                        height: img.height,
                        aspectRatio: img.width / img.height
                    });
                };
                img.onerror = reject;
                img.src = e.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    // Color utilities
    static hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    static rgbToHex(r, g, b) {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }

    static getContrastColor(hexcolor) {
        const rgb = this.hexToRgb(hexcolor);
        if (!rgb) return '#000000';

        const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
        return brightness > 128 ? '#000000' : '#FFFFFF';
    }

    // Local storage utilities
    static saveSettings(settings) {
        try {
            localStorage.setItem('minpic_settings', JSON.stringify(settings));
        } catch (error) {
            console.warn('无法保存设置到本地存储:', error);
        }
    }

    static loadSettings() {
        try {
            const saved = localStorage.getItem('minpic_settings');
            return saved ? JSON.parse(saved) : {};
        } catch (error) {
            console.warn('无法从本地存储加载设置:', error);
            return {};
        }
    }

    static clearSettings() {
        try {
            localStorage.removeItem('minpic_settings');
        } catch (error) {
            console.warn('无法清除本地存储设置:', error);
        }
    }

    // URL utilities
    static getDataUrlMimeType(dataUrl) {
        const match = dataUrl.match(/^data:([^;]+);/);
        return match ? match[1] : null;
    }

    static dataUrlToBlob(dataUrl) {
        const arr = dataUrl.split(',');
        const mime = arr[0].match(/:(.*?);/)[1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);

        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }

        return new Blob([u8arr], { type: mime });
    }

    // Browser detection
    static getBrowserInfo() {
        const ua = navigator.userAgent;
        const browsers = {
            chrome: /Chrome/.test(ua) && /Google Inc/.test(navigator.vendor),
            firefox: /Firefox/.test(ua),
            safari: /Safari/.test(ua) && /Apple Computer/.test(navigator.vendor),
            edge: /Edg/.test(ua)
        };

        return {
            ...browsers,
            name: Object.keys(browsers).find(key => browsers[key]) || 'unknown',
            version: ua.match(/(?:Chrome|Firefox|Safari|Edge)\/(\d+)/)?.[1] || 'unknown'
        };
    }

    // Feature detection
    static supportsFeatures() {
        return {
            webp: this.supportsWebP(),
            avif: this.supportsAVIF(),
            fileSystemAccess: 'showOpenFilePicker' in window,
            webAssembly: typeof WebAssembly === 'object',
            offscreenCanvas: typeof OffscreenCanvas !== 'undefined',
            webWorkers: typeof Worker !== 'undefined'
        };
    }

    static supportsWebP() {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    }

    static supportsAVIF() {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        return canvas.toDataURL('image/avif').indexOf('data:image/avif') === 0;
    }

    // Performance utilities
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    static throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Animation utilities
    static animate(element, keyframes, options) {
        return element.animate(keyframes, options);
    }

    static fadeIn(element, duration = 300) {
        element.style.opacity = '0';
        element.style.display = 'block';

        return this.animate(element, [
            { opacity: 0 },
            { opacity: 1 }
        ], {
            duration: duration,
            easing: 'ease-in-out'
        });
    }

    static fadeOut(element, duration = 300) {
        return this.animate(element, [
            { opacity: 1 },
            { opacity: 0 }
        ], {
            duration: duration,
            easing: 'ease-in-out'
        }).onfinish = () => {
            element.style.display = 'none';
        };
    }

    // Error handling
    static createError(message, code = null, details = null) {
        const error = new Error(message);
        error.code = code;
        error.details = details;
        return error;
    }

    static handleAsyncError(error, context = 'Unknown') {
        console.error(`[${context}] Error:`, error);

        // You could integrate with an error tracking service here
        if (window.errorTracker) {
            window.errorTracker.track(error, context);
        }
    }

    // Validation utilities
    static validateFileSize(file, maxSize = 50 * 1024 * 1024) {
        if (file.size > maxSize) {
            throw this.createError(
                `文件大小超过限制 (${this.formatFileSize(maxSize)})`,
                'FILE_TOO_LARGE',
                { fileSize: file.size, maxSize }
            );
        }
    }

    static validateImageDimensions(img, maxWidth = 4096, maxHeight = 4096) {
        if (img.width > maxWidth || img.height > maxHeight) {
            throw this.createError(
                `图片尺寸过大 (${img.width}x${img.height})`,
                'IMAGE_TOO_LARGE',
                { width: img.width, height: img.height, maxWidth, maxHeight }
            );
        }
    }

    // Notification utilities
    static showNotification(message, type = 'info', duration = 5000) {
        if (window.app && typeof window.app.showNotification === 'function') {
            window.app.showNotification(message, type);
        } else {
            // Fallback notification
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
}

// Performance monitoring
class PerformanceMonitor {
    constructor() {
        this.metrics = {};
        this.observers = [];
    }

    startTimer(name) {
        this.metrics[name] = performance.now();
    }

    endTimer(name) {
        if (this.metrics[name]) {
            const duration = performance.now() - this.metrics[name];
            console.debug(`[Performance] ${name}: ${duration.toFixed(2)}ms`);
            return duration;
        }
    }

    measureAsync(name, asyncFunction) {
        this.startTimer(name);
        return asyncFunction().finally(() => {
            this.endTimer(name);
        });
    }

    // Memory usage monitoring (if available)
    getMemoryUsage() {
        if (performance.memory) {
            return {
                used: performance.memory.usedJSHeapSize,
                total: performance.memory.totalJSHeapSize,
                limit: performance.memory.jsHeapSizeLimit
            };
        }
        return null;
    }
}

// Global instances
window.MinPicUtils = MinPicUtils;
window.PerformanceMonitor = PerformanceMonitor;
window.performanceMonitor = new PerformanceMonitor();