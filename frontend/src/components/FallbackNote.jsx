import React from 'react';

const FallbackNote = React.forwardRef((props, ref) => {
  return (
    <div className="fallback-note" ref={ref} id="fallbackNote">
      Showing partial sequence — connection is slow
    </div>
  );
});

FallbackNote.displayName = 'FallbackNote';
export default FallbackNote;