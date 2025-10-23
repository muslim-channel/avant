'use client';

import React, { useState, useRef, useEffect } from 'react';

const ProfilePictureCapture = ({ onCapture, onClose }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [capturedImage, setCapturedImage] = useState(null);
    const [cameraError, setCameraError] = useState(null);
    const [countdown, setCountdown] = useState(null);
    const [isFrontCamera, setIsFrontCamera] = useState(true);
    const [showGuide, setShowGuide] = useState(true);

    const guidelines = [
        'Face the camera directly',
        'Ensure good lighting',
        'Remove sunglasses and hats',
        'Keep a neutral expression',
        'Center your face in the circle'
    ];

    useEffect(() => {
        startCamera();
        return () => {
            stopCamera();
        };
    }, [isFrontCamera]);

    const startCamera = async () => {
        try {
            const constraints = {
                video: {
                    facingMode: isFrontCamera ? 'user' : 'environment',
                    width: { ideal: 1280 },
                    height: { ideal: 1280 }
                }
            };

            const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
            setStream(mediaStream);

            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }

            setCameraError(null);
        } catch (error) {
            console.error('Error accessing camera:', error);
            setCameraError('Unable to access camera. Please ensure camera permissions are granted.');
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    };

    const switchCamera = () => {
        setIsFrontCamera(!isFrontCamera);
    };

    const startCountdown = () => {
        setCountdown(3);
        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev === 1) {
                    clearInterval(timer);
                    capturePhoto();
                    return null;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');

            // Set canvas to square dimensions
            const size = Math.min(video.videoWidth, video.videoHeight);
            canvas.width = size;
            canvas.height = size;

            // Calculate centering offsets
            const offsetX = (video.videoWidth - size) / 2;
            const offsetY = (video.videoHeight - size) / 2;

            // Draw the centered square portion
            context.drawImage(
                video,
                offsetX, offsetY, size, size,
                0, 0, size, size
            );

            // Convert to base64
            const imageData = canvas.toDataURL('image/jpeg', 0.95);
            setCapturedImage(imageData);
        }
    };

    const retakePhoto = () => {
        setCapturedImage(null);
        setCountdown(null);
    };

    const confirmPhoto = () => {
        if (capturedImage) {
            onCapture(capturedImage);
            stopCamera();
        }
    };

    const handleClose = () => {
        stopCamera();
        onClose();
    };

    return (
        <div className="camera-modal">
            <div className="camera-container">
                {/* Header */}
                <div className="camera-header">
                    <h3>📸 Capture Profile Picture</h3>
                    <button onClick={handleClose} className="close-btn">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                {/* Guidelines Overlay */}
                {showGuide && !capturedImage && (
                    <div className="guide-overlay">
                        <div className="guide-content">
                            <h4>📋 Photo Guidelines</h4>
                            <ul>
                                {guidelines.map((guideline, index) => (
                                    <li key={index}>{guideline}</li>
                                ))}
                            </ul>
                            <button onClick={() => setShowGuide(false)} className="got-it-btn">
                                Got it!
                            </button>
                        </div>
                    </div>
                )}

                {/* Camera View */}
                <div className="camera-view">
                    {cameraError ? (
                        <div className="error-view">
                            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            <p>{cameraError}</p>
                            <button onClick={startCamera} className="retry-btn">
                                Try Again
                            </button>
                        </div>
                    ) : capturedImage ? (
                        <div className="preview-view">
                            <img src={capturedImage} alt="Profile preview" className="preview-image" />
                            <div className="preview-overlay">
                                <p>✓ Photo captured successfully</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                className="video-stream"
                            />

                            {/* Face Guide Circle */}
                            <div className="face-guide">
                                <div className="guide-circle">
                                    <svg viewBox="0 0 200 200" className="guide-svg">
                                        <circle
                                            cx="100"
                                            cy="100"
                                            r="95"
                                            fill="none"
                                            stroke="#10b981"
                                            strokeWidth="3"
                                            strokeDasharray="10,5"
                                        />
                                    </svg>
                                    <div className="guide-hint">
                                        Position your face here
                                    </div>
                                </div>
                            </div>

                            {/* Countdown Overlay */}
                            {countdown !== null && (
                                <div className="countdown-overlay">
                                    <div className="countdown-circle">
                                        {countdown}
                                    </div>
                                </div>
                            )}

                            {/* Camera Controls */}
                            <div className="camera-controls">
                                <button
                                    onClick={switchCamera}
                                    className="control-btn"
                                    title="Switch Camera"
                                >
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polyline points="23 4 23 10 17 10" />
                                        <polyline points="1 20 1 14 7 14" />
                                        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
                                    </svg>
                                </button>

                                <button
                                    onClick={startCountdown}
                                    className="capture-btn"
                                    title="Capture Photo"
                                    disabled={countdown !== null}
                                >
                                    <div className="capture-ring">
                                        <div className="capture-inner"></div>
                                    </div>
                                </button>

                                <button
                                    onClick={capturePhoto}
                                    className="control-btn"
                                    title="Quick Capture"
                                >
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                                    </svg>
                                </button>
                            </div>

                            {/* Instruction Hints */}
                            <div className="instruction-hints">
                                <div className="hint">
                                    Click the center button for a 3-second timer
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Action Buttons */}
                {capturedImage && (
                    <div className="action-buttons">
                        <button onClick={retakePhoto} className="retake-action-btn">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="1 4 1 10 7 10" />
                                <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                            </svg>
                            Retake
                        </button>
                        <button onClick={confirmPhoto} className="confirm-action-btn">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                            Use This Photo
                        </button>
                    </div>
                )}

                {/* Hidden canvas for image processing */}
                <canvas ref={canvasRef} style={{ display: 'none' }} />
            </div>

            <style jsx>{`
                .camera-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.95);
                    z-index: 1000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                }

                .camera-container {
                    width: 100%;
                    max-width: 500px;
                    background: #1f2937;
                    border-radius: 16px;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                    max-height: 90vh;
                }

                .camera-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 20px;
                    background: #111827;
                    border-bottom: 1px solid #374151;
                }

                .camera-header h3 {
                    color: white;
                    margin: 0;
                    font-size: 18px;
                    font-weight: 600;
                }

                .close-btn {
                    background: none;
                    border: none;
                    color: #9ca3af;
                    cursor: pointer;
                    padding: 4px;
                    display: flex;
                    transition: color 0.2s;
                }

                .close-btn:hover {
                    color: white;
                }

                .camera-view {
                    position: relative;
                    background: black;
                    aspect-ratio: 1;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                }

                .video-stream {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .face-guide {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 70%;
                    max-width: 300px;
                    aspect-ratio: 1;
                    pointer-events: none;
                }

                .guide-circle {
                    position: relative;
                    width: 100%;
                    height: 100%;
                }

                .guide-svg {
                    width: 100%;
                    height: 100%;
                    filter: drop-shadow(0 0 10px rgba(16, 185, 129, 0.5));
                }

                .guide-hint {
                    position: absolute;
                    bottom: -50px;
                    left: 50%;
                    transform: translateX(-50%);
                    color: white;
                    background: rgba(0, 0, 0, 0.7);
                    padding: 8px 16px;
                    border-radius: 20px;
                    font-size: 13px;
                    white-space: nowrap;
                }

                .countdown-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.7);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 10;
                }

                .countdown-circle {
                    width: 120px;
                    height: 120px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 64px;
                    font-weight: bold;
                    color: white;
                    animation: pulse 1s ease-in-out;
                }

                @keyframes pulse {
                    0%, 100% {
                        transform: scale(1);
                    }
                    50% {
                        transform: scale(1.1);
                    }
                }

                .camera-controls {
                    position: absolute;
                    bottom: 30px;
                    left: 50%;
                    transform: translateX(-50%);
                    display: flex;
                    align-items: center;
                    gap: 40px;
                }

                .control-btn {
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                    background: rgba(255, 255, 255, 0.2);
                    border: 2px solid rgba(255, 255, 255, 0.4);
                    color: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.2s;
                    backdrop-filter: blur(10px);
                }

                .control-btn:hover {
                    background: rgba(255, 255, 255, 0.3);
                    border-color: rgba(255, 255, 255, 0.6);
                }

                .capture-btn {
                    background: none;
                    border: none;
                    cursor: pointer;
                    padding: 0;
                    transition: opacity 0.2s;
                }

                .capture-btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .capture-ring {
                    width: 70px;
                    height: 70px;
                    border-radius: 50%;
                    background: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: transform 0.1s;
                }

                .capture-btn:active:not(:disabled) .capture-ring {
                    transform: scale(0.95);
                }

                .capture-inner {
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    border: 3px solid #1f2937;
                }

                .instruction-hints {
                    position: absolute;
                    top: 20px;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 90%;
                    max-width: 350px;
                }

                .hint {
                    background: rgba(0, 0, 0, 0.7);
                    color: white;
                    padding: 12px 20px;
                    border-radius: 8px;
                    font-size: 13px;
                    text-align: center;
                    backdrop-filter: blur(10px);
                }

                .guide-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.9);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 10;
                    padding: 20px;
                }

                .guide-content {
                    background: white;
                    padding: 32px;
                    border-radius: 16px;
                    max-width: 400px;
                    width: 100%;
                }

                .guide-content h4 {
                    margin: 0 0 20px 0;
                    color: #1f2937;
                    font-size: 20px;
                }

                .guide-content ul {
                    margin: 0 0 24px 0;
                    padding-left: 24px;
                    color: #4b5563;
                    line-height: 1.8;
                }

                .guide-content li {
                    margin-bottom: 8px;
                }

                .got-it-btn {
                    width: 100%;
                    padding: 14px;
                    background: linear-gradient(135deg, #1375ba 0%, #0f5f99 100%);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .got-it-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(19, 117, 186, 0.4);
                }

                .error-view {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 20px;
                    padding: 40px;
                    color: white;
                    text-align: center;
                }

                .error-view svg {
                    color: #ef4444;
                }

                .error-view p {
                    margin: 0;
                    color: #d1d5db;
                    line-height: 1.6;
                }

                .retry-btn {
                    padding: 12px 24px;
                    background: #1375ba;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .retry-btn:hover {
                    background: #0f5f99;
                }

                .preview-view {
                    position: relative;
                    width: 100%;
                    height: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .preview-image {
                    max-width: 80%;
                    max-height: 80%;
                    border-radius: 50%;
                    object-fit: cover;
                    aspect-ratio: 1;
                    border: 4px solid #10b981;
                }

                .preview-overlay {
                    position: absolute;
                    top: 20px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: rgba(16, 185, 129, 0.9);
                    color: white;
                    padding: 12px 24px;
                    border-radius: 8px;
                    font-weight: 500;
                }

                .action-buttons {
                    display: flex;
                    gap: 12px;
                    padding: 20px;
                    background: #111827;
                }

                .retake-action-btn,
                .confirm-action-btn {
                    flex: 1;
                    padding: 14px;
                    border-radius: 8px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.2s;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    border: none;
                }

                .retake-action-btn {
                    background: #374151;
                    color: white;
                }

                .retake-action-btn:hover {
                    background: #4b5563;
                }

                .confirm-action-btn {
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                    color: white;
                }

                .confirm-action-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
                }

                @media (max-width: 768px) {
                    .camera-modal {
                        padding: 0;
                    }

                    .camera-container {
                        max-width: 100%;
                        max-height: 100vh;
                        border-radius: 0;
                    }

                    .face-guide {
                        width: 75%;
                    }

                    .camera-controls {
                        gap: 30px;
                    }

                    .guide-content {
                        padding: 24px;
                    }
                }
            `}</style>
        </div>
    );
};

export default ProfilePictureCapture;


// # name
// # contact 
// # next of kin contact
// Job Category

// # photo