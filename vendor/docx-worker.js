// Converts a Word (.docx) file to HTML off the main thread (mammoth needs eval, which the page's CSP forbids).
self.window = self;
importScripts('mammoth.browser.min.js');
self.onmessage = async e => {
  try {
    const r = await mammoth.convertToHtml({ arrayBuffer: e.data });
    self.postMessage({ html: r.value });
  } catch (err) {
    self.postMessage({ error: String(err && err.message || err) });
  }
};
