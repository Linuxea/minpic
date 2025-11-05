// MinPic - Main Application JavaScript

class MinPicApp {
    constructor() {
        this.uploadedFiles = [];
        this.processedFiles = [];
        this.currentMode = 'compress'; // 'compress' or 'watermark'
        this.watermarkType = 'text'; // 'text' or 'image'
        this.watermarkPosition = 'center';
        this.statistics = {
            processedCount: 0,
            savedSpace: 0,
            compressionRate: 0
        };

        this.initializeEventListeners();
        this.initializeTabSwitching();
        this.initializeDragAndDrop();
        this.initializeWatermarkControls();
    }

    initializeEventListeners() {
        // File input listeners
        const fileInput = document.getElementById('fileInput');
        const watermarkFileInput = document.getElementById('watermarkFileInput');
        const logoFileInput = document.getElementById('logoFileInput');

        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.handleFileSelect(e, 'compress'));
        }

        if (watermarkFileInput) {
            watermarkFileInput.addEventListener('change', (e) => this.handleFileSelect(e, 'watermark'));
        }

        if (logoFileInput) {
            logoFileInput.addEventListener('change', (e) => this.handleLogoSelect(e));
        }

        // Quality slider
        const qualitySlider = document.getElementById('qualitySlider');
        const qualityValue = document.getElementById('qualityValue');
        if (qualitySlider && qualityValue) {
            qualitySlider.addEventListener('input', (e) => {
                qualityValue.textContent = e.target.value;
            });
        }

        // Compression buttons
        const compressBtn = document.getElementById('compressBtn');
        const clearBtn = document.getElementById('clearBtn');
        if (compressBtn) {
            compressBtn.addEventListener('click', () => this.startCompression());
        }
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearFiles());
        }

        // Watermark buttons
        const applyWatermarkBtn = document.getElementById('applyWatermarkBtn');
        const clearWatermarkBtn = document.getElementById('clearWatermarkBtn');
        if (applyWatermarkBtn) {
            applyWatermarkBtn.addEventListener('click', () => this.applyWatermark());
        }
        if (clearWatermarkBtn) {
            clearWatermarkBtn.addEventListener('click', () => this.clearWatermarkFiles());
        }

        // Watermark type buttons
        const textWatermarkBtn = document.getElementById('textWatermarkBtn');
        const imageWatermarkBtn = document.getElementById('imageWatermarkBtn');
        if (textWatermarkBtn) {
            textWatermarkBtn.addEventListener('click', () => this.setWatermarkType('text'));
        }
        if (imageWatermarkBtn) {
            imageWatermarkBtn.addEventListener('click', () => this.setWatermarkType('image'));
        }

        // Logo size slider
        const logoSize = document.getElementById('logoSize');
        if (logoSize) {
            logoSize.addEventListener('input', () => this.updateWatermarkPreview());
        }

        // Watermark text input
        const watermarkText = document.getElementById('watermarkText');
        if (watermarkText) {
            watermarkText.addEventListener('input', () => this.updateWatermarkPreview());
        }

        // Font size and opacity inputs
        const fontSize = document.getElementById('fontSize');
        const watermarkOpacity = document.getElementById('watermarkOpacity');
        if (fontSize) {
            fontSize.addEventListener('input', () => this.updateWatermarkPreview());
        }
        if (watermarkOpacity) {
            watermarkOpacity.addEventListener('input', () => this.updateWatermarkPreview());
        }
    }

    initializeTabSwitching() {
        // Tab switching functionality
        window.switchTab = (tabName) => {
            // Update tab buttons
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.remove('border-primary-500', 'text-primary-600');
                btn.classList.add('border-transparent', 'text-gray-500');
            });

            const activeTabBtn = document.getElementById(`${tabName}-tab`);
            if (activeTabBtn) {
                activeTabBtn.classList.remove('border-transparent', 'text-gray-500');
                activeTabBtn.classList.add('border-primary-500', 'text-primary-600');
            }

            // Update tab content
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });

            const activeContent = document.getElementById(`${tabName}-content`);
            if (activeContent) {
                activeContent.classList.add('active');
            }

            this.currentMode = tabName;
        };
    }

    initializeDragAndDrop() {
        // Compression drop zone
        const dropZone = document.getElementById('dropZone');
        if (dropZone) {
            dropZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                dropZone.classList.add('dragover');
            });

            dropZone.addEventListener('dragleave', () => {
                dropZone.classList.remove('dragover');
            });

            dropZone.addEventListener('drop', (e) => {
                e.preventDefault();
                dropZone.classList.remove('dragover');
                this.handleFileSelect(e, 'compress');
            });
        }

        // Watermark drop zone
        const watermarkDropZone = document.getElementById('watermarkDropZone');
        if (watermarkDropZone) {
            watermarkDropZone.addEventListener('dragover', (e) => {
                e.preventDefault();
                watermarkDropZone.classList.add('dragover');
            });

            watermarkDropZone.addEventListener('dragleave', () => {
                watermarkDropZone.classList.remove('dragover');
            });

            watermarkDropZone.addEventListener('drop', (e) => {
                e.preventDefault();
                watermarkDropZone.classList.remove('dragover');
                this.handleFileSelect(e, 'watermark');
            });
        }
    }

    initializeWatermarkControls() {
        // Position buttons
        document.querySelectorAll('.position-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.position-btn').forEach(b => {
                    b.classList.remove('btn-primary');
                    b.classList.add('btn-secondary');
                });
                e.target.classList.remove('btn-secondary');
                e.target.classList.add('btn-primary');
                this.watermarkPosition = e.target.dataset.position;
                this.updateWatermarkPreview();
            });
        });
    }

    handleFileSelect(event, mode) {
        const files = event.target.files || event.dataTransfer.files;
        if (!files || files.length === 0) return;

        const validFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
        if (validFiles.length === 0) {
            this.showNotification('请选择有效的图片文件', 'error');
            return;
        }

        this.uploadedFiles = validFiles;
        this.displayFiles(mode);
        this.enableActionButtons(mode);

        if (mode === 'watermark') {
            this.updateWatermarkPreview();
        }
    }

    handleLogoSelect(event) {
        const file = event.target.files[0];
        if (!file || !file.type.startsWith('image/')) {
            this.showNotification('请选择有效的图片文件作为Logo', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.watermarkLogo = e.target.result;
            this.updateWatermarkPreview();
        };
        reader.readAsDataURL(file);
    }

    displayFiles(mode) {
        if (this.uploadedFiles.length === 0) return;

        const previewArea = mode === 'compress'
            ? document.getElementById('previewArea')
            : document.getElementById('watermarkPreviewArea');

        if (!previewArea) return;

        previewArea.innerHTML = '';

        this.uploadedFiles.forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const fileItem = this.createFileItem(file, e.target.result, index);
                previewArea.appendChild(fileItem);
            };
            reader.readAsDataURL(file);
        });
    }

    createFileItem(file, dataUrl, index) {
        const div = document.createElement('div');
        div.className = 'file-item';
        div.innerHTML = `
            <div class="flex items-center space-x-4">
                <div class="flex-shrink-0">
                    <img src="${dataUrl}" alt="${file.name}" class="w-20 h-20 object-cover rounded-lg">
                </div>
                <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-900 truncate">${file.name}</p>
                    <p class="text-sm text-gray-500">${this.formatFileSize(file.size)}</p>
                    <div class="mt-2">
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            待处理
                        </span>
                    </div>
                </div>
                <div class="flex-shrink-0">
                    <button onclick="app.removeFile(${index})" class="text-red-600 hover:text-red-800">
                        <i data-feather="x-circle" class="w-5 h-5"></i>
                    </button>
                </div>
            </div>
        `;

        // Re-initialize feather icons for this new content
        setTimeout(() => feather.replace(), 100);

        return div;
    }

    removeFile(index) {
        this.uploadedFiles.splice(index, 1);
        this.displayFiles(this.currentMode);

        if (this.uploadedFiles.length === 0) {
            this.enableActionButtons(this.currentMode, false);
            this.resetPreviewArea(this.currentMode);
        }
    }

    enableActionButtons(mode, enable = true) {
        const compressBtn = document.getElementById('compressBtn');
        const clearBtn = document.getElementById('clearBtn');
        const applyWatermarkBtn = document.getElementById('applyWatermarkBtn');
        const clearWatermarkBtn = document.getElementById('clearWatermarkBtn');

        if (mode === 'compress') {
            if (compressBtn) compressBtn.disabled = !enable;
            if (clearBtn) clearBtn.disabled = !enable;
        } else if (mode === 'watermark') {
            if (applyWatermarkBtn) applyWatermarkBtn.disabled = !enable;
            if (clearWatermarkBtn) clearWatermarkBtn.disabled = !enable;
        }
    }

    setWatermarkType(type) {
        this.watermarkType = type;

        const textBtn = document.getElementById('textWatermarkBtn');
        const imageBtn = document.getElementById('imageWatermarkBtn');
        const textSettings = document.getElementById('textWatermarkSettings');
        const imageSettings = document.getElementById('imageWatermarkSettings');

        if (type === 'text') {
            textBtn.classList.remove('btn-secondary');
            textBtn.classList.add('btn-primary');
            imageBtn.classList.remove('btn-primary');
            imageBtn.classList.add('btn-secondary');
            textSettings.classList.remove('hidden');
            imageSettings.classList.add('hidden');
        } else {
            textBtn.classList.remove('btn-primary');
            textBtn.classList.add('btn-secondary');
            imageBtn.classList.remove('btn-secondary');
            imageBtn.classList.add('btn-primary');
            textSettings.classList.add('hidden');
            imageSettings.classList.remove('hidden');
        }

        this.updateWatermarkPreview();
    }

    updateWatermarkPreview() {
        // This will be implemented in the watermark.js file
        // For now, just make sure the method exists
    }

    startCompression() {
        if (this.uploadedFiles.length === 0) {
            this.showNotification('请先上传图片', 'error');
            return;
        }

        this.showProgress();
        this.processImages();
    }

    processImages() {
        const quality = document.getElementById('qualitySlider').value / 100;
        const format = document.getElementById('formatSelect').value;
        let processedCount = 0;
        let totalSaved = 0;
        this.processedFiles = [];

        this.showProgress();
        this.updateProgress(0);

        this.uploadedFiles.forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    this.compressImage(img, quality, format, file, (compressedDataUrl, compressedSize) => {
                        const saved = file.size - compressedSize;
                        totalSaved += saved;
                        processedCount++;

                        // Store processed file
                        this.processedFiles.push({
                            originalFile: file,
                            compressedDataUrl: compressedDataUrl,
                            compressedSize: compressedSize,
                            savedSize: saved,
                            compressionRate: ((saved / file.size) * 100).toFixed(1)
                        });

                        // Update progress
                        const progress = (processedCount / this.uploadedFiles.length) * 100;
                        this.updateProgress(progress);

                        if (processedCount === this.uploadedFiles.length) {
                            this.completeCompression(totalSaved);
                        }
                    });
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    compressImage(img, quality, format, originalFile, callback) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Calculate new dimensions if needed (optional resize logic)
        canvas.width = img.width;
        canvas.height = img.height;

        // Draw image on canvas
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Determine output format
        let outputFormat = format;
        if (format === 'original') {
            outputFormat = originalFile.type.split('/')[1] || 'jpeg';
        }

        // Convert format names
        if (outputFormat === 'jpg') outputFormat = 'jpeg';

        // Compress and get data URL
        canvas.toBlob((blob) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                callback(e.target.result, blob.size);
            };
            reader.readAsDataURL(blob);
        }, `image/${outputFormat}`, quality);
    }

    completeCompression(savedSpace) {
        this.hideProgress();
        this.updateStatistics(savedSpace);
        this.showCompressionResults();
        this.showNotification('图片压缩完成！', 'success');
    }

  showCompressionResults() {
        if (!this.processedFiles || this.processedFiles.length === 0) return;

        const previewArea = document.getElementById('previewArea');
        previewArea.innerHTML = '';

        const resultsContainer = document.createElement('div');
        resultsContainer.className = 'space-y-4';

        this.processedFiles.forEach((processedFile, index) => {
            const resultItem = document.createElement('div');
            resultItem.className = 'file-item bg-white rounded-lg shadow-sm border border-gray-200 p-6';

            resultItem.innerHTML = `
                <div class="flex items-center space-x-4">
                    <div class="flex-shrink-0">
                        <img src="${processedFile.compressedDataUrl}" alt="${processedFile.originalFile.name}"
                             class="w-24 h-24 object-cover rounded-lg">
                    </div>
                    <div class="flex-1 min-w-0">
                        <h4 class="text-md font-semibold text-gray-900 truncate">${processedFile.originalFile.name}</h4>
                        <div class="mt-2 space-y-1">
                            <div class="flex justify-between text-sm">
                                <span class="text-gray-500">原大小:</span>
                                <span class="text-gray-900">${this.formatFileSize(processedFile.originalFile.size)}</span>
                            </div>
                            <div class="flex justify-between text-sm">
                                <span class="text-gray-500">压缩后:</span>
                                <span class="text-gray-900">${this.formatFileSize(processedFile.compressedSize)}</span>
                            </div>
                            <div class="flex justify-between text-sm">
                                <span class="text-gray-500">节省:</span>
                                <span class="text-green-600 font-medium">${processedFile.compressionRate}% (${this.formatFileSize(processedFile.savedSize)})</span>
                            </div>
                        </div>
                    </div>
                    <div class="flex-shrink-0 space-y-2">
                        <button onclick="app.downloadSingleImage(${index})"
                                class="btn btn-primary px-3 py-2 text-sm">
                            <i data-feather="download" class="w-4 h-4 inline mr-1"></i>
                            下载
                        </button>
                        <button onclick="app.previewImage('${processedFile.compressedDataUrl}')"
                                class="btn btn-secondary px-3 py-2 text-sm">
                            <i data-feather="eye" class="w-4 h-4 inline mr-1"></i>
                            预览
                        </button>
                    </div>
                </div>
            `;

            resultsContainer.appendChild(resultItem);
        });

        // 添加批量下载按钮
        if (this.processedFiles.length > 1) {
            const batchDownloadBtn = document.createElement('div');
            batchDownloadBtn.className = 'mt-6 text-center';
            batchDownloadBtn.innerHTML = `
                <button onclick="app.downloadAllImages()" class="btn btn-primary px-6 py-3">
                    <i data-feather="download" class="w-5 h-5 inline mr-2"></i>
                    下载所有图片 (${this.processedFiles.length})
                </button>
            `;
            resultsContainer.appendChild(batchDownloadBtn);
        }

        previewArea.appendChild(resultsContainer);

        // 重新初始化图标
        setTimeout(() => feather.replace(), 100);
    }

    applyWatermark() {
        if (this.uploadedFiles.length === 0) {
            this.showNotification('请先上传图片', 'error');
            return;
        }

        this.showProgress();
        this.processWatermarks();
    }

    processWatermarks() {
        let processedCount = 0;
        this.processedFiles = [];
        this.showProgress();
        this.updateProgress(0);

        this.uploadedFiles.forEach((file, index) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    this.addWatermarkToImage(img, (watermarkedDataUrl) => {
                        processedCount++;

                        // Store processed file
                        this.processedFiles.push({
                            originalFile: file,
                            watermarkedDataUrl: watermarkedDataUrl,
                            processedSize: this.getDataUrlSize(watermarkedDataUrl)
                        });

                        // Update progress
                        const progress = (processedCount / this.uploadedFiles.length) * 100;
                        this.updateProgress(progress);

                        if (processedCount === this.uploadedFiles.length) {
                            this.hideProgress();
                            this.showWatermarkResults();
                            this.showNotification('水印添加完成！', 'success');
                        }
                    });
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    addWatermarkToImage(img, callback) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = img.width;
        canvas.height = img.height;

        // Draw original image
        ctx.drawImage(img, 0, 0);

        // Add watermark
        if (this.watermarkType === 'text') {
            this.addTextWatermark(ctx, canvas);
        } else {
            this.addImageWatermark(ctx, canvas);
        }

        callback(canvas.toDataURL());
    }

    addTextWatermark(ctx, canvas) {
        const text = document.getElementById('watermarkText').value;
        const fontSize = document.getElementById('fontSize').value;
        const opacity = document.getElementById('watermarkOpacity').value / 100;

        ctx.font = `${fontSize}px Arial`;
        ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
        ctx.strokeStyle = `rgba(0, 0, 0, ${opacity})`;
        ctx.lineWidth = 2;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const position = this.calculateWatermarkPosition(ctx, text, canvas.width, canvas.height);

        ctx.strokeText(text, position.x, position.y);
        ctx.fillText(text, position.x, position.y);
    }

    addImageWatermark(ctx, canvas) {
        if (!this.watermarkLogo) return;

        const logo = new Image();
        logo.onload = () => {
            const size = document.getElementById('logoSize').value / 100;
            const logoWidth = canvas.width * size;
            const logoHeight = (logo.height / logo.width) * logoWidth;

            const position = this.calculateWatermarkPosition(null, null, canvas.width, canvas.height, logoWidth, logoHeight);

            ctx.globalAlpha = 0.7;
            ctx.drawImage(logo, position.x, position.y, logoWidth, logoHeight);
            ctx.globalAlpha = 1;
        };
        logo.src = this.watermarkLogo;
    }

    calculateWatermarkPosition(ctx, text, canvasWidth, canvasHeight, logoWidth = 0, logoHeight = 0) {
        const padding = 20;
        const textWidth = ctx ? ctx.measureText(text).width : logoWidth;
        const textHeight = ctx ? parseInt(ctx.font) : logoHeight;

        const positions = {
            'top-left': { x: padding, y: padding },
            'top-center': { x: canvasWidth / 2, y: padding },
            'top-right': { x: canvasWidth - padding, y: padding },
            'middle-left': { x: padding, y: canvasHeight / 2 },
            'center': { x: canvasWidth / 2, y: canvasHeight / 2 },
            'middle-right': { x: canvasWidth - padding, y: canvasHeight / 2 },
            'bottom-left': { x: padding, y: canvasHeight - padding },
            'bottom-center': { x: canvasWidth / 2, y: canvasHeight - padding },
            'bottom-right': { x: canvasWidth - padding, y: canvasHeight - padding }
        };

        return positions[this.watermarkPosition] || positions['center'];
    }

    updateStatistics(savedSpace) {
        this.statistics.processedCount += this.uploadedFiles.length;
        this.statistics.savedSpace += savedSpace;

        const originalSize = this.uploadedFiles.reduce((sum, file) => sum + file.size, 0);
        const newSize = originalSize - savedSpace;
        this.statistics.compressionRate = originalSize > 0 ? (savedSpace / originalSize * 100).toFixed(1) : 0;

        // Update UI
        document.getElementById('processedCount').textContent = this.statistics.processedCount;
        document.getElementById('savedSpace').textContent = this.formatFileSize(this.statistics.savedSpace);
        document.getElementById('compressionRate').textContent = `${this.statistics.compressionRate}%`;
    }

    clearFiles() {
        this.uploadedFiles = [];
        this.resetPreviewArea('compress');
        this.enableActionButtons('compress', false);

        // Reset file input
        const fileInput = document.getElementById('fileInput');
        if (fileInput) fileInput.value = '';
    }

    clearWatermarkFiles() {
        this.uploadedFiles = [];
        this.resetPreviewArea('watermark');
        this.enableActionButtons('watermark', false);

        // Reset file input
        const watermarkFileInput = document.getElementById('watermarkFileInput');
        if (watermarkFileInput) watermarkFileInput.value = '';
    }

    resetPreviewArea(mode) {
        const previewArea = mode === 'compress'
            ? document.getElementById('previewArea')
            : document.getElementById('watermarkPreviewArea');

        if (!previewArea) return;

        const icons = {
            compress: 'image',
            watermark: 'edit-3'
        };

        const messages = {
            compress: {
                title: '暂无图片',
                subtitle: '请上传图片开始处理'
            },
            watermark: {
                title: '暂无图片',
                subtitle: '请上传图片开始添加水印'
            }
        };

        previewArea.innerHTML = `
            <div class="text-center text-gray-500">
                <i data-feather="${icons[mode]}" class="w-16 h-16 mx-auto mb-4"></i>
                <p>${messages[mode].title}</p>
                <p class="text-sm mt-2">${messages[mode].subtitle}</p>
            </div>
        `;

        setTimeout(() => feather.replace(), 100);
    }

    showProgress() {
        const progressContainer = document.getElementById('progressContainer');
        if (progressContainer) {
            progressContainer.classList.remove('hidden');
            this.updateProgress(0);
        }
    }

    hideProgress() {
        const progressContainer = document.getElementById('progressContainer');
        if (progressContainer) {
            progressContainer.classList.add('hidden');
        }
    }

    updateProgress(percentage) {
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');

        if (progressFill) {
            progressFill.style.width = `${percentage}%`;
        }
        if (progressText) {
            progressText.textContent = `${Math.round(percentage)}%`;
        }
    }

      downloadSingleImage(index) {
        if (!this.processedFiles || !this.processedFiles[index]) return;

        const processedFile = this.processedFiles[index];
        const link = document.createElement('a');
        link.href = processedFile.compressedDataUrl;

        // 生成新文件名
        const originalName = processedFile.originalFile.name;
        const nameWithoutExt = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
        const extension = this.getFileExtension(processedFile.compressedDataUrl) || '.jpg';
        link.download = `${nameWithoutExt}_compressed${extension}`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.showNotification('下载开始', 'success');
    }

    downloadAllImages() {
        if (!this.processedFiles || this.processedFiles.length === 0) return;

        // 单个文件依次下载（避免浏览器阻止批量下载）
        this.processedFiles.forEach((processedFile, index) => {
            setTimeout(() => {
                this.downloadSingleImage(index);
            }, index * 500); // 每500ms下载一个文件
        });

        this.showNotification(`开始下载 ${this.processedFiles.length} 个文件`, 'success');
    }

    previewImage(dataUrl) {
        // 创建预览模态框
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-auto">
                <div class="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
                    <h3 class="text-lg font-semibold">图片预览</h3>
                    <button onclick="this.closest('.fixed').remove()" class="text-gray-500 hover:text-gray-700">
                        <i data-feather="x" class="w-6 h-6"></i>
                    </button>
                </div>
                <div class="p-4">
                    <img src="${dataUrl}" alt="预览" class="max-w-full h-auto rounded">
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        setTimeout(() => feather.replace(), 100);

        // 点击背景关闭
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }

    getFileExtension(dataUrl) {
        const mime = dataUrl.match(/^data:([^;]+);/);
        if (!mime) return '.jpg';

        const mimeToExt = {
            'image/jpeg': '.jpg',
            'image/png': '.png',
            'image/webp': '.webp',
            'image/avif': '.avif'
        };

        return mimeToExt[mime[1]] || '.jpg';
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg z-50 transform transition-all duration-300 translate-x-full`;

        const colors = {
            success: 'bg-green-500 text-white',
            error: 'bg-red-500 text-white',
            info: 'bg-blue-500 text-white'
        };

        notification.classList.add(...colors[type].split(' '));
        notification.innerHTML = `
            <div class="flex items-center">
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-gray-200">
                    <i data-feather="x" class="w-4 h-4"></i>
                </button>
            </div>
        `;

        document.body.appendChild(notification);
        setTimeout(() => feather.replace(), 100);

        // Animate in
        setTimeout(() => {
            notification.classList.remove('translate-x-full');
        }, 100);

        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.classList.add('translate-x-full');
            setTimeout(() => notification.remove(), 300);
        }, 5000);
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    showWatermarkResults() {
        if (!this.processedFiles || this.processedFiles.length === 0) return;

        const previewArea = document.getElementById('watermarkPreviewArea');
        previewArea.innerHTML = '';

        const resultsContainer = document.createElement('div');
        resultsContainer.className = 'space-y-4';

        this.processedFiles.forEach((processedFile, index) => {
            const resultItem = document.createElement('div');
            resultItem.className = 'file-item bg-white rounded-lg shadow-sm border border-gray-200 p-6';

            const watermarkType = this.watermarkType === 'text' ? '文字水印' : '图片水印';
            const watermarkContent = this.watermarkType === 'text'
                ? document.getElementById('watermarkText').value
                : 'Logo';

            resultItem.innerHTML = `
                <div class="flex items-center space-x-4">
                    <div class="flex-shrink-0">
                        <img src="${processedFile.watermarkedDataUrl}" alt="${processedFile.originalFile.name}"
                             class="w-24 h-24 object-cover rounded-lg">
                    </div>
                    <div class="flex-1 min-w-0">
                        <h4 class="text-md font-semibold text-gray-900 truncate">${processedFile.originalFile.name}</h4>
                        <div class="mt-2 space-y-1">
                            <div class="flex justify-between text-sm">
                                <span class="text-gray-500">原大小:</span>
                                <span class="text-gray-900">${this.formatFileSize(processedFile.originalFile.size)}</span>
                            </div>
                            <div class="flex justify-between text-sm">
                                <span class="text-gray-500">水印类型:</span>
                                <span class="text-gray-900">${watermarkType}</span>
                            </div>
                            <div class="flex justify-between text-sm">
                                <span class="text-gray-500">水印内容:</span>
                                <span class="text-gray-900">${watermarkContent}</span>
                            </div>
                        </div>
                    </div>
                    <div class="flex-shrink-0 space-y-2">
                        <button onclick="app.downloadWatermarkedImage(${index})"
                                class="btn btn-primary px-3 py-2 text-sm">
                            <i data-feather="download" class="w-4 h-4 inline mr-1"></i>
                            下载
                        </button>
                        <button onclick="app.previewImage('${processedFile.watermarkedDataUrl}')"
                                class="btn btn-secondary px-3 py-2 text-sm">
                            <i data-feather="eye" class="w-4 h-4 inline mr-1"></i>
                            预览
                        </button>
                    </div>
                </div>
            `;

            resultsContainer.appendChild(resultItem);
        });

        // 添加批量下载按钮
        if (this.processedFiles.length > 1) {
            const batchDownloadBtn = document.createElement('div');
            batchDownloadBtn.className = 'mt-6 text-center';
            batchDownloadBtn.innerHTML = `
                <button onclick="app.downloadAllWatermarkedImages()" class="btn btn-primary px-6 py-3">
                    <i data-feather="download" class="w-5 h-5 inline mr-2"></i>
                    下载所有图片 (${this.processedFiles.length})
                </button>
            `;
            resultsContainer.appendChild(batchDownloadBtn);
        }

        previewArea.appendChild(resultsContainer);

        // 重新初始化图标
        setTimeout(() => feather.replace(), 100);
    }

    downloadWatermarkedImage(index) {
        if (!this.processedFiles || !this.processedFiles[index]) return;

        const processedFile = this.processedFiles[index];
        const link = document.createElement('a');
        link.href = processedFile.watermarkedDataUrl;

        // 生成新文件名
        const originalName = processedFile.originalFile.name;
        const nameWithoutExt = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
        const extension = this.getFileExtension(processedFile.watermarkedDataUrl) || '.jpg';
        link.download = `${nameWithoutExt}_watermarked${extension}`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.showNotification('下载开始', 'success');
    }

    downloadAllWatermarkedImages() {
        if (!this.processedFiles || this.processedFiles.length === 0) return;

        // 单个文件依次下载
        this.processedFiles.forEach((processedFile, index) => {
            setTimeout(() => {
                this.downloadWatermarkedImage(index);
            }, index * 500);
        });

        this.showNotification(`开始下载 ${this.processedFiles.length} 个文件`, 'success');
    }

    getDataUrlSize(dataUrl) {
        const base64 = dataUrl.split(',')[1];
        return base64.length * 0.75; // Base64编码大约比原始数据大33%
    }
}

// Initialize the application
const app = new MinPicApp();