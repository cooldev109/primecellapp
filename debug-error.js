// Add this to see React error stack
const originalError = console.error;
console.error = function(...args) {
  if (args[0]?.includes?.('text node')) {
    console.log('=== TEXT NODE ERROR CAUGHT ===');
    console.trace('Stack trace:');
  }
  originalError.apply(console, args);
};
