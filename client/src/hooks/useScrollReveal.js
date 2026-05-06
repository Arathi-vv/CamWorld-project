import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const useScrollReveal = () => {
    const location = useLocation();

    useEffect(() => {
        let observer;
        const timer = setTimeout(() => {
            const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
            
            observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('active');
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            });

            revealElements.forEach((el) => observer.observe(el));
        }, 100);

        return () => {
            clearTimeout(timer);
            if (observer) observer.disconnect();
        };
    }, [location.pathname]);
};

export default useScrollReveal;
