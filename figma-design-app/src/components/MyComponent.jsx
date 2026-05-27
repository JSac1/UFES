import React from 'react';

// This is a simple reusable component!
// You can copy this file whenever you need a new component.
export default function MyComponent({ title, description }) {
  const styles = {
    container: {
      border: '1px solid #ccc',
      borderRadius: '8px',
      padding: '20px',
      margin: '10px 0',
      backgroundColor: '#f9f9f9',
      color: '#333'
    },
    title: {
      marginTop: 0,
      color: '#2c3e50'
    }
  };

  return (
    <div style={styles.container}>
      {/* We use the "title" prop here */}
      <h2 style={styles.title}>{title || "Default Title"}</h2>
      
      {/* We use the "description" prop here */}
      <p>{description || "You can pass custom text here!"}</p>
    </div>
  );
}
