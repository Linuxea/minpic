// Upload Module - Enhanced file upload functionality

class UploadManager {
    constructor() {
        this.supportedFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif'];
        this.maxFileSize = 50 * 1024 * 1024; // 50MB
        this.maxFiles = 10;
    }

    validateFiles(files) {
        const errors = [];
        const validFiles = [];

        Array.from(files).forEach(file => {
            // Check file type
            if (!this.supportedFormats.includes(file.type)) {
                errors.push(`文件 "${file.name}" 格式不支持`);
                return;
            }

            // Check file size
            if (file.size > this.maxFileSize) {
                errors.push(`文件 "${file.name}" 超过50MB限制`);
                return;
            }

            validFiles.push(file);
        });

        // Check number of files
        if (validFiles.length > this.maxFiles) {
            errors.push(`一次最多处理${this.maxFiles}个文件`);
            return { errors, validFiles: validFiles.slice(0, this.maxFiles) };
        }

        return { errors, validFiles };
    }

    createFilePreview(file, dataUrl) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                resolve({
                    file,
                    dataUrl,
                    width: img.width,
                    height: img.height,
                    aspectRatio: img.width / img.height,
                    formattedSize: this.formatFileSize(file.size)
                });
            };
            img.src = dataUrl;
        });
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    createUploadProgress() {
        const progressDiv = document.createElement('div');
        progressDiv.className = 'upload-progress';
        progressDiv.innerHTML = `
            <div class="flex items-center justify-center p-8">
                <div class="text-center">
                    <div class="spinner w-8 h-8 mx-auto mb-4"></div>
                    <p class="text-sm text-gray-600">正在处理图片...</p>
                </div>
            </div>
        `;
        return progressDiv;
    }

    showFileError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'bg-red-50 border border-red-200 rounded-lg p-4 mb-4';
        errorDiv.innerHTML = `
            <div class="flex items-center">
                <i data-feather="alert-circle" class="w-5 h-5 text-red-600 mr-2"></i>
                <span class="text-red-800">${message}</span>
            </div>
        `;
        return errorDiv;
    }
}

// File System Access API Support (for modern browsers)
class FileSystemAccess {
    static isSupported() {
        return 'showOpenFilePicker' in window;
    }

    static async openFiles(options = {}) {
        if (!this.isSupported()) {
            throw new Error('File System Access API not supported');
        }

        const defaultOptions = {
            multiple: true,
            types: [{
                description: 'Image files',
                accept: {
                    'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.avif']
                }
            }]
        };

        const fileHandles = await window.showOpenFilePicker({ ...defaultOptions, ...options });
        const files = await Promise.all(fileHandles.map(handle => handle.getFile()));
        return files;
    }
}

// Drag and Drop Enhancement
class DragDropHandler {
    constructor(dropZone, onDrop) {
        this.dropZone = dropZone;
        this.onDrop = onDrop;
        this.dropZoneTimeout = null;
        this.initializeHandlers();
    }

    initializeHandlers() {
        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            this.dropZone.addEventListener(eventName, this.preventDefaults, false);
            document.body.addEventListener(eventName, this.preventDefaults, false);
        });

        // Highlight drop zone when item is dragged over it
        ['dragenter', 'dragover'].forEach(eventName => {
            this.dropZone.addEventListener(eventName, this.highlight.bind(this), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            this.dropZone.addEventListener(eventName, this.unhighlight.bind(this), false);
        });

        // Handle dropped files
        this.dropZone.addEventListener('drop', this.handleDrop.bind(this), false);
    }

    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    highlight(e) {
        clearTimeout(this.dropZoneTimeout);
        this.dropZone.classList.add('dragover');
    }

    unhighlight(e) {
        this.dropZoneTimeout = setTimeout(() => {
            this.dropZone.classList.remove('dragover');
        }, 100);
    }

    handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        this.onDrop(files);
    }
}

// Export classes
window.UploadManager = UploadManager;
window.FileSystemAccess = FileSystemAccess;
window.DragDropHandler = DragDropHandler;