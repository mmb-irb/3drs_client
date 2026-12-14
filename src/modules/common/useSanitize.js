import DOMPurify from 'dompurify'

// HTML that comes from users (captions written in the editor, residue names read from uploaded structures) is
// cleaned before it is shown with v-html, so it can't run scripts in the visitor's browser.

// captions: the same tags, links and colours the server keeps when a caption is saved
const captionConfig = {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'span', 'a', 'sub', 'sup', 'ol', 'ul', 'li', 'blockquote', 'code', 'pre'],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'style'],
}

// legend: only the app's own <span class="..."> styling around residue names
const legendConfig = {
    ALLOWED_TAGS: ['span'],
    ALLOWED_ATTR: ['class'],
}

// style: only text colours (what pasted text keeps); target: only new tabs
const colorDeclaration = /^(color|background-color)\s*:\s*(#[0-9a-f]{3,8}|rgba?\(\s*[0-9.]+%?\s*(,\s*[0-9.]+%?\s*){2,3}\)|[a-z]{3,20})$/i
DOMPurify.addHook('uponSanitizeAttribute', (node, data) => {
    if (data.attrName === 'style') {
        const declarations = data.attrValue.split(';').map(d => d.trim()).filter(d => d !== '')
        if (!declarations.every(d => colorDeclaration.test(d))) data.keepAttr = false
    }
    if (data.attrName === 'target' && data.attrValue !== '_blank') data.keepAttr = false
})
// links opening a new tab can't reach back to this page
DOMPurify.addHook('afterSanitizeAttributes', node => {
    if (node.tagName === 'A' && node.getAttribute('target') === '_blank') node.setAttribute('rel', 'noopener noreferrer')
})

export default function useSanitize() {
    const sanitizeCaption = html => DOMPurify.sanitize(html || '', captionConfig)
    const sanitizeLegend = html => DOMPurify.sanitize(html === undefined || html === null ? '' : String(html), legendConfig)
    return { sanitizeCaption, sanitizeLegend }
}
