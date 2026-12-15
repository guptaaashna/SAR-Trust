import React, { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';

export function PlotlyChart({ data, layout, config, className = '' }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const mergedLayout = {
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(11,18,33,0.65)',
      font: { color: '#CBD5E1', family: 'Inter, sans-serif', size: 11 },
      margin: { t: 36, r: 20, b: 44, l: 52 },
      ...layout,
    };

    const mergedConfig = {
      responsive: true,
      displayModeBar: false,
      ...config,
    };

    Plotly.react(el, data, mergedLayout, mergedConfig);

    const handleResize = () => {
      if (containerRef.current) {
        Plotly.Plots.resize(containerRef.current);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data, layout, config]);

  return <div ref={containerRef} className={`w-full h-full ${className}`} />;
}
