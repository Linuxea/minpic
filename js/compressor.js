// Image Compression Module

class ImageCompressor {
    constructor() {
        this.defaultQuality = 0.8;
        this.supportedFormats = ['jpeg', 'png', 'webp'];
        this.maxWidth = 4096;
        this.maxHeight = 4096;
    }

    async compressImage(file, options = {}) {
        const {
            quality = this.defaultQuality,
            format = 'original',
            maxWidth = this.maxWidth,
            maxHeight = this.maxHeight,
            progressive = true,
            preserveMetadata = false
        } = options;

        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                const img = new Image();

                img.onload = () => {
                    try {
                        const result = this.processImage(img, file, options);
                        resolve(result);
                    } catch (error) {
                        reject(error);
                    }
                };

                img.onerror = () => {
                    reject(new Error('图片加载失败'));
                };

                img.src = e.target.result;
            };

            reader.onerror = () => {
                reject(new Error('文件读取失败'));
            };

            reader.readAsDataURL(file);
        });
    }

    processImage(img, originalFile, options) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Calculate new dimensions
        const { width, height } = this.calculateDimensions(
            img.width,
            img.height,
            options.maxWidth,
            options.maxHeight
        );

        canvas.width = width;
        canvas.height = height;

        // Set background for transparent images if converting to JPEG
        if (options.format === 'jpeg' && this.hasTransparency(originalFile.type)) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
        }

        // Enable image smoothing for better quality
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Draw image
        ctx.drawImage(img, 0, 0, width, height);

        // Determine output format
        const outputFormat = this.getOutputFormat(originalFile.type, options.format);
        const mimeType = `image/${outputFormat}`;

        // Compress and get blob
        return new Promise((resolve) => {
            canvas.toBlob((blob) => {
                const result = {
                    blob,
                    dataUrl: this.blobToDataUrl(blob),
                    originalSize: originalFile.size,
                    compressedSize: blob.size,
                    originalFormat: originalFile.type.split('/')[1],
                    compressedFormat: outputFormat,
                    compressionRatio: ((originalFile.size - blob.size) / originalFile.size * 100).toFixed(1),
                    dimensions: { width, height },
                    quality: options.quality
                };

                resolve(result);
            }, mimeType, options.quality);
        });
    }

    calculateDimensions(originalWidth, originalHeight, maxWidth, maxHeight) {
        let { width, height } = { width: originalWidth, height: originalHeight };

        // Check if resize is needed
        if (width > maxWidth || height > maxHeight) {
            const aspectRatio = width / height;

            if (width > height) {
                width = Math.min(width, maxWidth);
                height = width / aspectRatio;
            } else {
                height = Math.min(height, maxHeight);
                width = height * aspectRatio;
            }

            // Ensure integer dimensions
            width = Math.round(width);
            height = Math.round(height);
        }

        return { width, height };
    }

    getOutputFormat(originalFormat, targetFormat) {
        if (targetFormat === 'original') {
            return originalFormat.split('/')[1] || 'jpeg';
        }

        // Convert common format names
        const formatMap = {
            'jpg': 'jpeg',
            'jpeg': 'jpeg',
            'png': 'png',
            'webp': 'webp'
        };

        return formatMap[targetFormat.toLowerCase()] || 'jpeg';
    }

    hasTransparency(format) {
        return format === 'image/png' || format === 'image/webp';
    }

    blobToDataUrl(blob) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.readAsDataURL(blob);
        });
    }

    // Advanced compression methods
    async smartCompress(file, targetSizeKB = null) {
        if (!targetSizeKB) {
            return this.compressImage(file);
        }

        const targetSizeBytes = targetSizeKB * 1024;
        let quality = 0.9;
        let bestResult = null;

        // Binary search for optimal quality
        while (quality >= 0.1) {
            try {
                const result = await this.compressImage(file, { quality });

                if (result.compressedSize <= targetSizeBytes) {
                    bestResult = result;
                    break;
                }

                if (!bestResult || result.compressedSize < bestResult.compressedSize) {
                    bestResult = result;
                }

                quality -= 0.1;
            } catch (error) {
                quality -= 0.1;
            }
        }

        return bestResult;
    }

    // Batch compression with progress tracking
    async batchCompress(files, options = {}, onProgress = null) {
        const results = [];

        for (let i = 0; i < files.length; i++) {
            try {
                const result = await this.compressImage(files[i], options);
                results.push({ file: files[i], result, error: null });

                if (onProgress) {
                    onProgress((i + 1) / files.length * 100);
                }
            } catch (error) {
                results.push({ file: files[i], result: null, error: error.message });
            }
        }

        return results;
    }

    // Image optimization based on content
    analyzeImageContent(img, ctx) {
        const canvas = ctx.canvas;
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        let totalBrightness = 0;
        let colorVariation = 0;
        const sampleSize = 1000;
        const step = Math.floor(data.length / 4 / sampleSize);

        let prevBrightness = null;
        for (let i = 0; i < data.length; i += 4 * step) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            const brightness = (r + g + b) / 3;
            totalBrightness += brightness;

            if (prevBrightness !== null) {
                colorVariation += Math.abs(brightness - prevBrightness);
            }
            prevBrightness = brightness;
        }

        const avgBrightness = totalBrightness / sampleSize;
        const avgVariation = colorVariation / sampleSize;

        return {
            brightness: avgBrightness / 255,
            complexity: avgVariation / 255,
            recommendedQuality: this.getRecommendedQuality(avgBrightness / 255, avgVariation / 255)
        };
    }

    getRecommendedQuality(brightness, complexity) {
        // Adjust quality based on image characteristics
        if (complexity > 0.3) {
            // Complex image - higher quality
            return 0.85;
        } else if (brightness < 0.2 || brightness > 0.8) {
            // Very dark or very bright image - medium quality
            return 0.75;
        } else {
            // Normal image - standard quality
            return 0.8;
        }
    }
}

// Export the compressor class
window.ImageCompressor = ImageCompressor;