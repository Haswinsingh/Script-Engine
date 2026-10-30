// Script Engine Official OAuth Integration Service (Google Identity Services & Meta SDK)

let googleScriptLoading = false;
let googleScriptLoaded = false;
let facebookScriptLoading = false;
let facebookScriptLoaded = false;

/**
 * Dynamically loads the Google Identity Services client script
 */
export const loadGoogleSDK = () => {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.google?.accounts?.id) {
      googleScriptLoaded = true;
      return resolve(window.google);
    }

    if (googleScriptLoaded) return resolve(window.google);

    if (googleScriptLoading) {
      const interval = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(interval);
          resolve(window.google);
        }
      }, 50);
      return;
    }

    googleScriptLoading = true;
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      googleScriptLoaded = true;
      googleScriptLoading = false;
      resolve(window.google);
    };
    script.onerror = () => {
      googleScriptLoading = false;
      reject(new Error('Failed to load Google Identity Services SDK'));
    };
    document.body.appendChild(script);
  });
};

/**
 * Initializes Google Identity Services with FedCM support
 * @param {object} params Configuration parameters
 */
export const initializeGoogleIdentity = async ({ clientId, callback, autoSelect = false }) => {
  if (!clientId || clientId.trim() === '' || clientId.includes('your-google-client-id')) {
    throw new Error('Google OAuth Client ID is not configured. Please define VITE_GOOGLE_CLIENT_ID in client/.env');
  }

  const google = await loadGoogleSDK();

  google.accounts.id.initialize({
    client_id: clientId,
    callback: (response) => {
      if (response?.credential) {
        callback(response.credential);
      } else {
        console.warn('[Google Identity] Response received without credential:', response);
      }
    },
    use_fedcm_for_prompt: true,
    use_fedcm_for_button: true,
    auto_select: autoSelect,
    cancel_on_tap_outside: true
  });

  return google;
};

/**
 * Renders the official Google Identity Services button into a target container DOM element
 * @param {HTMLElement} container DOM element to render the button into
 * @param {object} options Google button styling options
 */
export const renderGoogleButton = async (container, options = {}) => {
  if (!container) return;
  const google = await loadGoogleSDK();

  google.accounts.id.renderButton(container, {
    type: 'standard',
    theme: options.theme || 'outline',
    size: options.size || 'large',
    text: options.text || 'continue_with',
    shape: options.shape || 'rectangular',
    logo_alignment: options.logoAlignment || 'left',
    width: options.width || 340,
    ...options
  });
};

/**
 * Prompts the user with the Google Identity Services One Tap / FedCM dialog without deprecated status methods
 */
export const triggerGooglePrompt = async () => {
  try {
    const google = await loadGoogleSDK();
    google.accounts.id.prompt();
  } catch (err) {
    console.warn('[Google Identity] Prompt error:', err.message);
  }
};

/**
 * Initializes and triggers Google Sign-In flow (FedCM-compatible)
 * @param {string} clientId Google OAuth Client ID
 * @param {function} onCredentialSuccess Callback receiving { credential }
 */
export const triggerGoogleSignIn = async (clientId, onCredentialSuccess) => {
  if (!clientId || clientId.trim() === '' || clientId.includes('your-google-client-id')) {
    throw new Error('Google OAuth Client ID is not configured. Please define VITE_GOOGLE_CLIENT_ID in client/.env');
  }

  const google = await loadGoogleSDK();

  return new Promise((resolve, reject) => {
    try {
      google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response?.credential) {
            onCredentialSuccess(response.credential);
            resolve(response.credential);
          } else {
            reject(new Error('Google sign-in did not return a valid credential'));
          }
        },
        use_fedcm_for_prompt: true,
        use_fedcm_for_button: true,
        auto_select: false,
        cancel_on_tap_outside: true
      });

      // Trigger FedCM browser-native prompt cleanly (no deprecated status notification methods)
      google.accounts.id.prompt();
    } catch (err) {
      reject(err);
    }
  });
};

/**
 * Dynamically loads Meta / Facebook JavaScript SDK
 */
export const loadFacebookSDK = (appId) => {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.FB) {
      facebookScriptLoaded = true;
      return resolve(window.FB);
    }

    if (facebookScriptLoaded) return resolve(window.FB);

    if (facebookScriptLoading) {
      const interval = setInterval(() => {
        if (window.FB) {
          clearInterval(interval);
          resolve(window.FB);
        }
      }, 50);
      return;
    }

    facebookScriptLoading = true;
    window.fbAsyncInit = function () {
      window.FB.init({
        appId: appId || '',
        cookie: true,
        xfbml: true,
        version: 'v19.0'
      });
      facebookScriptLoaded = true;
      facebookScriptLoading = false;
      resolve(window.FB);
    };

    const script = document.createElement('script');
    script.id = 'facebook-jssdk';
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      facebookScriptLoading = false;
      reject(new Error('Failed to load Meta / Facebook SDK'));
    };
    document.body.appendChild(script);
  });
};

/**
 * Triggers genuine Meta / Facebook Login dialogue with robust scope error handling
 * Resolves 'Invalid Scopes: email' by supporting configurable scopes and fallback to public_profile
 * @param {string} appId Facebook App ID
 * @param {object} options Configuration options ({ scope, allowFallback })
 */
export const triggerFacebookSignIn = async (appId, options = {}) => {
  if (!appId || appId.trim() === '' || appId.includes('your-facebook-app-id')) {
    throw new Error('Meta Facebook App ID is not configured. Please define VITE_FACEBOOK_APP_ID in client/.env');
  }

  const FB = await loadFacebookSDK(appId);

  // By default, request public_profile. If options specify email, request public_profile,email
  // Note: Requesting 'email' on Meta apps without App Review / enabled Use Case triggers "Invalid Scopes: email"
  const primaryScope = options.scope || (options.includeEmail ? 'public_profile,email' : 'public_profile');

  const executeLogin = (targetScope) => {
    return new Promise((resolve, reject) => {
      FB.login(
        (response) => {
          if (response.authResponse) {
            resolve({
              accessToken: response.authResponse.accessToken,
              userID: response.authResponse.userID,
              grantedScopes: response.authResponse.grantedScopes
            });
          } else {
            if (response.status === 'not_authorized') {
              reject(new Error('Facebook sign-in was not authorized by the user.'));
            } else {
              reject(new Error('Facebook sign-in was cancelled or encountered a permission error.'));
            }
          }
        },
        { scope: targetScope, return_scopes: true }
      );
    });
  };

  try {
    return await executeLogin(primaryScope);
  } catch (err) {
    // If primary scope failed and included email, retry seamlessly with public_profile
    if (primaryScope.includes('email') && options.allowFallback !== false) {
      console.warn('[Facebook Auth] Scope error detected. Retrying with verified public_profile scope...');
      return await executeLogin('public_profile');
    }
    throw err;
  }
};
