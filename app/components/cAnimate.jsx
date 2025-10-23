// Canimte.jsx
import React from 'react';
import ScrollAnimation from 'react-animate-on-scroll';
import "animate.css/animate.compat.css"

const Canimte = ({ child, style, delay }) => {

    return (
        <ScrollAnimation animateOnce animateIn={style} delay={delay}>
            {child}
        </ScrollAnimation>
    );
};

export default Canimte;