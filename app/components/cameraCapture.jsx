'use client';

import React, { useState, useRef, useEffect } from 'react';

const CameraCapture = ({ documentType, onCapture, onClose }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [capturedImage, setCapturedImage] = useState(null);
    const [cameraError, setCameraError] = useState(null);
    const [isFlashOn, setIsFlashOn] = useState(false);
    const [isFrontCamera, setIsFrontCamera] = useState(false);
    const [showGuide, setShowGuide] = useState(false);

    const documentGuides = {
        id_front: {
            title: 'National ID - Front Side',
            instructions: [
                'Place your ID card within the frame',
                'Ensure all text is clearly visible',
                'Avoid glare and shadows',
                'Make sure the entire card is visible'
            ]
        },
        id_back: {
            title: 'National ID - Back Side',
            instructions: [
                'Flip your ID card to the back side',
                'Ensure all information is readable',
                'Avoid glare and shadows',
                'Capture the entire card'
            ]
        },
        passport: {
            title: 'Passport Bio Page',
            instructions: [
                'Open your passport to the photo page',
                'Ensure all details are clearly visible',
                'Avoid glare from the plastic cover',
                'Make sure text is sharp and readable'
            ]
        },
        additional_doc: {
            title: 'Additional Document',
            instructions: [
                'Place the document within the frame',
                'Ensure all information is visible',
                'Avoid glare and shadows',
                'Capture the entire document'
            ]
        }
    };

    const guide = documentGuides[documentType] || documentGuides.additional_doc;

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
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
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

    const toggleFlash = async () => {
        if (stream) {
            const track = stream.getVideoTracks()[0];
            const capabilities = track.getCapabilities();

            if (capabilities.torch) {
                try {
                    await track.applyConstraints({
                        advanced: [{ torch: !isFlashOn }]
                    });
                    setIsFlashOn(!isFlashOn);
                } catch (error) {
                    console.error('Flash not supported:', error);
                }
            }
        }
    };

    const switchCamera = () => {
        setIsFrontCamera(!isFrontCamera);
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');

            // Check if mobile
            const isMobile = window.innerWidth <= 768;

            if (isMobile) {
                // Calculate crop area matching the frame (85% width)
                const videoWidth = video.videoWidth;
                const videoHeight = video.videoHeight;
                const cropWidthPercent = 0.85;
                const aspectRatio = 1.586;

                const cropWidth = videoWidth * cropWidthPercent;
                const cropHeight = cropWidth / aspectRatio;

                const cropX = (videoWidth - cropWidth) / 2;
                const cropY = (videoHeight - cropHeight) / 2;

                canvas.width = cropWidth;
                canvas.height = cropHeight;

                context.drawImage(
                    video,
                    cropX, cropY, cropWidth, cropHeight,
                    0, 0, cropWidth, cropHeight
                );
            } else {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
            }

            const imageData = canvas.toDataURL('image/jpeg', 0.95);
            setCapturedImage(imageData);
        }
    };

    const retakePhoto = () => {
        setCapturedImage(null);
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
                    <h3>{guide.title}</h3>
                    <button onClick={handleClose} className="close-btn">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                {/* Instructions Overlay */}
                {showGuide && !capturedImage && (
                    <div className="guide-overlay">
                        <div className="guide-content">
                            <h4>📋 Capture Guidelines</h4>
                            <ul>
                                {guide.instructions.map((instruction, index) => (
                                    <li key={index}>{instruction}</li>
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
                            <img src={capturedImage} alt="Captured document" />
                            {/* <div className="preview-overlay">
                                <p>✓ Photo captured successfully</p>
                            </div> */}
                        </div>
                    ) : (
                        <>
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                className="video-stream"
                            />

                            {/* Document Frame Guide */}
                            <div className="document-frame">
                                <div className="corner corner-tl"></div>
                                <div className="corner corner-tr"></div>
                                <div className="corner corner-bl"></div>
                                <div className="corner corner-br"></div>
                                <div className="frame-hint">
                                    Place document here
                                </div>
                            </div>

                            {/* Camera Controls */}
                            <div className="camera-controls">
                                <button
                                    onClick={toggleFlash}
                                    className={`control-btn ${isFlashOn ? 'active' : ''}`}
                                    title="Toggle Flash"
                                >
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                                    </svg>
                                </button>

                                <button
                                    onClick={capturePhoto}
                                    className="capture-btn"
                                    title="Capture Photo"
                                >
                                    <div className="capture-ring">
                                        <div className="capture-inner"></div>
                                    </div>
                                </button>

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
                    max-width: 600px;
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
                    aspect-ratio: 4/3;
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

                .document-frame {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 80%;
                    max-width: 400px;
                    aspect-ratio: 1.6;
                    pointer-events: none;
                }

                .corner {
                    position: absolute;
                    width: 40px;
                    height: 40px;
                    border: 3px solid #10b981;
                }

                .corner-tl {
                    top: 0;
                    left: 0;
                    border-right: none;
                    border-bottom: none;
                    border-radius: 12px 0 0 0;
                }

                .corner-tr {
                    top: 0;
                    right: 0;
                    border-left: none;
                    border-bottom: none;
                    border-radius: 0 12px 0 0;
                }

                .corner-bl {
                    bottom: 0;
                    left: 0;
                    border-right: none;
                    border-top: none;
                    border-radius: 0 0 0 12px;
                }

                .corner-br {
                    bottom: 0;
                    right: 0;
                    border-left: none;
                    border-top: none;
                    border-radius: 0 0 12px 0;
                }

                .frame-hint {
                    position: absolute;
                    bottom: -40px;
                    left: 50%;
                    transform: translateX(-50%);
                    color: white;
                    background: rgba(0, 0, 0, 0.7);
                    padding: 8px 16px;
                    border-radius: 20px;
                    font-size: 14px;
                    white-space: nowrap;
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

                .control-btn.active {
                    background: #10b981;
                    border-color: #10b981;
                }

                .capture-btn {
                    background: none;
                    border: none;
                    cursor: pointer;
                    padding: 0;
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

                .capture-btn:active .capture-ring {
                    transform: scale(0.95);
                }

                .capture-inner {
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    border: 3px solid #1f2937;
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
                }

                .preview-view img {
                    width: 100%;
                    height: 100%;
                    object-fit: contain;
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

                    .document-frame {
                        width: 85%;
                    }

                    .camera-controls {
                        gap: 30px;
                    }
                }
            `}</style>
        </div>
    );
};

export default CameraCapture;