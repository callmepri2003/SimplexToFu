import { TEXT_PHONE } from '../data/content'
import { trackEvent } from '../hooks/useAnalytics'
import { getAttribution } from './attribution'

const DEFAULT_MESSAGE = "Hi Simplex, I'd like to book a free first lesson for my child."

// Opens the phone's own messages app with the text started. "?&body=" is the form both
// iPhone and Android accept.
export function textUrl(message = DEFAULT_MESSAGE) {
  return `sms:${TEXT_PHONE}?&body=${encodeURIComponent(message)}`
}

// A text tap is intent, not a confirmed lead, so Meta gets the standard
// Contact event and optimisation stays pointed at real form submissions (Lead).
export function trackText(location) {
  const { channel, channel_detail } = getAttribution()
  trackEvent('text_clicked', { location, channel, channel_detail })
  if (typeof window.fbq === 'function') window.fbq('track', 'Contact')
}

export function trackPhone(location) {
  const { channel, channel_detail } = getAttribution()
  trackEvent('phone_clicked', { location, channel, channel_detail })
  if (typeof window.fbq === 'function') window.fbq('track', 'Contact')
}
