import { useState, useCallback, useEffect } from 'react';
import * as api from '../api';

const useRazorpay = () => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const loadScript = useCallback(() => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                setIsLoaded(true);
                resolve(true);
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            script.onload = () => {
                setIsLoaded(true);
                resolve(true);
            };
            script.onerror = () => {
                setIsLoaded(false);
                resolve(false);
            };
            document.body.appendChild(script);
        });
    }, []);

    // Preload script on mount
    useEffect(() => {
        loadScript();
    }, [loadScript]);

    const initiatePayment = useCallback(async ({ 
        amount, 
        orderId, 
        description, 
        userInfo, 
        onSuccess, 
        onFailure, 
        onDismiss 
    }) => {
        setIsProcessing(true);
        try {
            // Ensure script is loaded
            const loaded = await loadScript();
            if (!loaded) {
                throw new Error('Failed to load Razorpay SDK. Please check your connection.');
            }

            // Fetch config and create order in parallel for efficiency
            const [keyRes, rzpOrderRes] = await Promise.all([
                api.API.get('/payment/config'),
                api.API.post('/payment/razorpay', { amount })
            ]);

            const { key } = keyRes.data;
            const rzpOrder = rzpOrderRes.data;

            if (!rzpOrder || !rzpOrder.id) {
                throw new Error('Failed to create payment order.');
            }

            const options = {
                key: key,
                amount: rzpOrder.amount,
                currency: 'INR',
                name: 'CamWorld Security',
                description: description || 'Security Solutions',
                image: '/vite.svg',
                order_id: rzpOrder.id,
                handler: async function (response) {
                    try {
                        await onSuccess(response);
                    } catch (err) {
                        onFailure(err);
                    } finally {
                        setIsProcessing(false);
                    }
                },
                prefill: {
                    name: userInfo.name,
                    email: userInfo.email,
                    contact: userInfo.phone || ''
                },
                theme: { color: '#00f3ff' },
                modal: {
                    ondismiss: function () {
                        setIsProcessing(false);
                        if (onDismiss) onDismiss();
                    }
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response) {
                setIsProcessing(false);
                if (onFailure) onFailure(response.error);
            });
            rzp.open();
        } catch (error) {
            setIsProcessing(false);
            const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
            if (onFailure) onFailure({ message: errorMessage });
        }
    }, [loadScript]);

    return { isLoaded, isProcessing, setIsProcessing, initiatePayment, loadScript };
};

export default useRazorpay;
