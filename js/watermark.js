// Watermark Module

class WatermarkManager {
    constructor() {
        this.defaultSettings = {
            text: {
                content: '© MinPic',
                font: 'Arial',
                size: 24,
                color: '#FFFFFF',
                strokeColor: '#000000',
                strokeWidth: 2,
                opacity: 0.5,
                rotation: 0
            },
            image: {
                opacity: 0.7,
                scale: 0.2,
                padding: 20
            },
            position: {
                x: 'center',
                y: 'center',
                offsetX: 0,
                offsetY: 0
            }
        };

        this.positionPresets = {
            'top-left': { x: 'left', y: 'top' },
            'top-center': { x: 'center', y: 'top' },
            'top-right': { x: 'right', y: 'top' },
            'middle-left': { x: 'left', y: 'center' },
            'center': { x: 'center', y: 'center' },
            'middle-right': { x: 'right', y: 'center' },
            'bottom-left': { x: 'left', y: 'bottom' },
            'bottom-center': { x: 'center', y: 'bottom' },
            'bottom-right': { x: 'right', y: 'bottom' }
        };
    }

    async addTextWatermark(imageDataUrl, settings = {}) {
        const finalSettings = { ...this.defaultSettings.text, ...settings };

        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                try {
                    const result = this.applyTextWatermark(img, finalSettings);
                    resolve(result);
                } catch (error) {
                    reject(error);
                }
            };
            img.onerror = () => reject(new Error('图片加载失败'));
            img.src = imageDataUrl;
        });
    }

    async addImageWatermark(imageDataUrl, watermarkDataUrl, settings = {}) {
        const finalSettings = { ...this.defaultSettings.image, ...settings };

        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                const watermarkImg = new Image();
                watermarkImg.onload = () => {
                    try {
                        const result = this.applyImageWatermark(img, watermarkImg, finalSettings);
                        resolve(result);
                    } catch (error) {
                        reject(error);
                    }
                };
                watermarkImg.onerror = () => reject(new Error('水印图片加载失败'));
                watermarkImg.src = watermarkDataUrl;
            };
            img.onerror = () => reject(new Error('图片加载失败'));
            img.src = imageDataUrl;
        });
    }

    applyTextWatermark(img, settings) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = img.width;
        canvas.height = img.height;

        // Draw original image
        ctx.drawImage(img, 0, 0);

        // Setup text properties
        ctx.font = `${settings.size}px ${settings.font}`;
        ctx.fillStyle = this.hexToRgba(settings.color, settings.opacity);
        ctx.strokeStyle = this.hexToRgba(settings.strokeColor, settings.opacity);
        ctx.lineWidth = settings.strokeWidth;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Calculate text position
        const position = this.calculateTextPosition(ctx, settings.content, canvas.width, canvas.height, settings.position);

        // Apply rotation if needed
        if (settings.rotation !== 0) {
            ctx.save();
            ctx.translate(position.x, position.y);
            ctx.rotate((settings.rotation * Math.PI) / 180);
            ctx.strokeText(settings.content, 0, 0);
            ctx.fillText(settings.content, 0, 0);
            ctx.restore();
        } else {
            ctx.strokeText(settings.content, position.x, position.y);
            ctx.fillText(settings.content, position.x, position.y);
        }

        return {
            dataUrl: canvas.toDataURL(),
            width: canvas.width,
            height: canvas.height
        };
    }

    applyImageWatermark(img, watermarkImg, settings) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = img.width;
        canvas.height = img.height;

        // Draw original image
        ctx.drawImage(img, 0, 0);

        // Calculate watermark dimensions
        const watermarkWidth = img.width * settings.scale;
        const watermarkHeight = (watermarkImg.height / watermarkImg.width) * watermarkWidth;

        // Calculate position
        const position = this.calculateImagePosition(canvas.width, canvas.height, watermarkWidth, watermarkHeight, settings);

        // Apply watermark with opacity
        ctx.globalAlpha = settings.opacity;
        ctx.drawImage(watermarkImg, position.x, position.y, watermarkWidth, watermarkHeight);
        ctx.globalAlpha = 1;

        return {
            dataUrl: canvas.toDataURL(),
            width: canvas.width,
            height: canvas.height
        };
    }

    calculateTextPosition(ctx, text, canvasWidth, canvasHeight, positionSettings) {
        const textMetrics = ctx.measureText(text);
        const textWidth = textMetrics.width;
        const textHeight = parseInt(ctx.font);

        const positions = {
            x: this.getCoordinate(textWidth, canvasWidth, positionSettings.x || 'center', positionSettings.offsetX || 0),
            y: this.getCoordinate(textHeight, canvasHeight, positionSettings.y || 'center', positionSettings.offsetY || 0)
        };

        return positions;
    }

    calculateImagePosition(canvasWidth, canvasHeight, watermarkWidth, watermarkHeight, settings) {
        const positions = {
            x: this.getCoordinate(watermarkWidth, canvasWidth, settings.position?.x || 'center', settings.offsetX || 0),
            y: this.getCoordinate(watermarkHeight, canvasHeight, settings.position?.y || 'center', settings.offsetY || 0)
        };

        return positions;
    }

    getCoordinate(elementSize, canvasSize, alignment, offset) {
        let position;

        switch (alignment) {
            case 'left':
            case 'top':
                position = offset + 20;
                break;
            case 'right':
            case 'bottom':
                position = canvasSize - elementSize - offset - 20;
                break;
            case 'center':
            default:
                position = (canvasSize - elementSize) / 2 + offset;
                break;
        }

        return Math.max(0, Math.min(position, canvasSize - elementSize));
    }

    hexToRgba(hex, opacity) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        if (result) {
            const r = parseInt(result[1], 16);
            const g = parseInt(result[2], 16);
            const b = parseInt(result[3], 16);
            return `rgba(${r}, ${g}, ${b}, ${opacity})`;
        }
        return `rgba(255, 255, 255, ${opacity})`;
    }

    // Batch watermark processing
    async batchAddWatermark(files, watermarkType, watermarkData, settings = {}, onProgress = null) {
        const results = [];

        for (let i = 0; i < files.length; i++) {
            try {
                let result;
                if (watermarkType === 'text') {
                    result = await this.addTextWatermark(files[i], { ...settings, ...watermarkData });
                } else {
                    result = await this.addImageWatermark(files[i], watermarkData, settings);
                }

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

    // Create pattern watermark (repeated watermark)
    createPatternWatermark(img, text, settings = {}) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = img.width;
        canvas.height = img.height;

        // Draw original image
        ctx.drawImage(img, 0, 0);

        // Create pattern
        const patternCanvas = document.createElement('canvas');
        const patternCtx = patternCanvas.getContext('2d');

        const patternWidth = 300;
        const patternHeight = 150;
        patternCanvas.width = patternWidth;
        patternCanvas.height = patternHeight;

        // Draw text on pattern
        patternCtx.font = `${settings.size || 20}px ${settings.font || 'Arial'}`;
        patternCtx.fillStyle = this.hexToRgba(settings.color || '#000000', settings.opacity || 0.1);
        patternCtx.textAlign = 'center';
        patternCtx.textBaseline = 'middle';
        patternCtx.fillText(text, patternWidth / 2, patternHeight / 2);

        // Create pattern and fill canvas
        const pattern = ctx.createPattern(patternCanvas, 'repeat');
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        return {
            dataUrl: canvas.toDataURL(),
            width: canvas.width,
            height: canvas.height
        };
    }

    // Advanced positioning with smart detection
    calculateSmartPosition(img, textOrWatermarkSize, settings) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;

        // Draw image to analyze
        ctx.drawImage(img, 0, 0);

        // Analyze image to find "empty" areas for watermark
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const brightnessMap = this.analyzeBrightness(imageData);

        // Find best position based on brightness and complexity
        const bestPosition = this.findBestWatermarkPosition(brightnessMap, textOrWatermarkSize);

        return bestPosition;
    }

    analyzeBrightness(imageData) {
        const data = imageData.data;
        const width = imageData.width;
        const height = imageData.height;
        const blockSize = 50;
        const blocks = [];

        for (let y = 0; y < height; y += blockSize) {
            for (let x = 0; x < width; x += blockSize) {
                let totalBrightness = 0;
                let pixelCount = 0;

                for (let dy = 0; dy < blockSize && y + dy < height; dy++) {
                    for (let dx = 0; dx < blockSize && x + dx < width; dx++) {
                        const index = ((y + dy) * width + (x + dx)) * 4;
                        const r = data[index];
                        const g = data[index + 1];
                        const b = data[index + 2];
                        const brightness = (r + g + b) / 3;
                        totalBrightness += brightness;
                        pixelCount++;
                    }
                }

                blocks.push({
                    x: x,
                    y: y,
                    brightness: totalBrightness / pixelCount,
                    width: Math.min(blockSize, width - x),
                    height: Math.min(blockSize, height - y)
                });
            }
        }

        return blocks;
    }

    findBestWatermarkPosition(brightnessMap, watermarkSize) {
        // Find the brightest area that can fit the watermark
        let bestArea = null;
        let bestBrightness = 0;

        brightnessMap.forEach(area => {
            if (area.width >= watermarkSize.width && area.height >= watermarkSize.height) {
                if (area.brightness > bestBrightness) {
                    bestBrightness = area.brightness;
                    bestArea = area;
                }
            }
        });

        return bestArea || { x: 20, y: 20 };
    }
}

// Export the watermark manager
window.WatermarkManager = WatermarkManager;