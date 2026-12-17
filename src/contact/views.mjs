import { esc, icon, slash } from '../components.mjs'
import { person } from '../content/profile.mjs'

// Web3Forms' public form ID only. Never put a private API key or account token here.
const accessKey = 'b4989f67-4074-4b6c-8522-4844b7aa7767'

export const contactAssets = (base) => `<link rel="stylesheet" href="${base}contact.css">
<script defer src="${base}contact.js"></script>`

export const contactProps = 'data-contact aria-haspopup="dialog" aria-controls="contact-panel"'
const envelope =
  '<svg class="icon envelope" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg>'
export const contactButton = (style = 'journal-link') =>
  `<button type="button" class="${style} contact-trigger" ${contactProps}>${envelope}Contact</button>`

export function contactDialog(subject = '') {
  return `<dialog id="contact-panel" aria-labelledby="contact-title">
  <div class="letter-sheet">
    <div class="letter-head">
      <p class="eyebrow">${slash} ${esc(person.name)}</p>
      <h2 id="contact-title">Let’s connect<span>.</span></h2>
      <button type="button" class="letter-close circle" aria-label="Close contact form">
        <svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"><path d="m5 5 14 14M19 5 5 19"/></svg>
      </button>
    </div>
    <form class="letter-form" method="dialog" novalidate>
      <input name="access_key" type="hidden" value="${esc(accessKey)}">
      <input name="botcheck" type="checkbox" tabindex="-1" autocomplete="off" hidden aria-hidden="true">
      <fieldset>
        <div class="letter-fields">
          <label class="letter-field"><span id="label-name">Full Name</span>
            <input type="text" name="name" autocomplete="name" required maxlength="120" autofocus aria-labelledby="label-name" aria-describedby="error-name">
            <small id="error-name"></small>
          </label>
          <label class="letter-field"><span id="label-email">Email Address</span>
            <input type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" required maxlength="254" aria-labelledby="label-email" aria-describedby="error-email">
            <small id="error-email"></small>
          </label>
          <label class="letter-field full"><span id="label-subject">Subject</span>
            <textarea name="subject" rows="1" required maxlength="300" aria-labelledby="label-subject" aria-describedby="error-subject">${esc(subject)}</textarea>
            <small id="error-subject"></small>
          </label>
          <label class="letter-field full"><span id="label-message">Message</span>
            <textarea name="message" rows="4" required maxlength="5000" aria-labelledby="label-message" aria-describedby="error-message"></textarea>
            <small id="error-message"></small>
          </label>
        </div>
        <div class="letter-actions">
          <button class="letter-send" type="submit"><span>Send Message</span>${icon('out')}<i aria-hidden="true"></i></button>
          <p class="letter-note">To ${esc(person.name.split(' ')[0])} via Web3Forms</p>
        </div>
      </fieldset>
      <p class="letter-status" role="status" aria-live="polite" aria-atomic="true"></p>
    </form>
    <div class="letter-receipt" hidden>
      <span class="letter-tick">${icon('check')}</span>
      <h3 tabindex="-1">Message sent.</h3>
      <p>Thanks for reaching out to me.</p>
      <button class="letter-send" type="button">Done ${icon('check')}</button>
    </div>
  </div>
</dialog>`
}
