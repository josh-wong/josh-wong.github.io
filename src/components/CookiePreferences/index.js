import React from 'react';
import {resetCookieConsentValue} from 'react-cookie-consent';
import {consentCookieName, oneDriveConsentCookieName} from '../ConsentContext';

export default function CookiePreferences() {
  function resetPreferences() {
    resetCookieConsentValue(consentCookieName);
    resetCookieConsentValue(oneDriveConsentCookieName);
    window.location.reload();
  }

  return (
    <button
      className="button button--secondary cookie-preferences-button"
      type="button"
      onClick={resetPreferences}
    >
      Change cookie preferences
    </button>
  );
}
