import {useEffect, useState} from 'react';
import Link from '@docusaurus/Link';
import {Cookies, getCookieConsentValue, resetCookieConsentValue} from 'react-cookie-consent';

import {oneDriveConsentCookieName} from '../ConsentContext';
import styles from './styles.module.css';

const presentationUrl =
  'https://1drv.ms/p/c/76afcf7155c69850/IQQcScb1LuIUS6CUxAruyy6eATj1KsL_gyjEjZwb865CbsE?em=2&wdAr=1.7777777777777777';

export default function OneDrivePresentation() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isConnecting, setIsConnecting] = useState(true);

  useEffect(() => {
    setIsLoaded(getCookieConsentValue(oneDriveConsentCookieName) === 'true');
  }, []);

  const allowPresentation = () => {
    Cookies.set(oneDriveConsentCookieName, 'true', {
      expires: 150,
      path: '/',
      sameSite: 'lax',
      secure: window.location.protocol === 'https:',
    });
    setIsLoaded(true);
  };

  const stopLoadingPresentation = () => {
    resetCookieConsentValue(oneDriveConsentCookieName);
    setIsLoaded(false);
    setIsConnecting(true);
  };

  if (!isLoaded) {
    return (
      <>
        <p>
          Your choice also enables automatic loading on future visits. See the{' '}
          <Link to="/cookies/">cookie policy</Link> for consent and privacy
          details.
        </p>
        <button
          className="button button--primary"
          type="button"
          onClick={allowPresentation}>
          Allow OneDrive and load presentation
        </button>
      </>
    );
  }

  return (
    <>
      {isConnecting && (
        <>
          <p role="status">Connecting to OneDrive...</p>
          <progress aria-label="Connecting to OneDrive" />
        </>
      )}
      <div className={styles.frame}>
        <iframe
          src={presentationUrl}
          title="Docs as data with MarkdownDB presentation"
          onLoad={() => setIsConnecting(false)}
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      <button
        className="button button--secondary"
        type="button"
        onClick={stopLoadingPresentation}>
        Stop loading OneDrive automatically
      </button>
    </>
  );
}
