import React from 'react';

export function Surface({ children, className = '', style, ...props }) {
  return (
    <section
      className={`panel ${className}`.trim()}
      style={{
        background: '#fff',
        border: '1px solid #eaecf1',
        borderRadius: '9px',
        boxShadow: '0 1px 2px #19233d08',
        ...style,
      }}
      {...props}
    >
      {children}
    </section>
  );
}
