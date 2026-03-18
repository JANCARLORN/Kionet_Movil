function normalizeBase64(base64url) {
  const base64 = String(base64url ?? "")
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const padding = base64.length % 4;
  if (!padding) return base64;
  return `${base64}${"=".repeat(4 - padding)}`;
}

export function base64urlToBuffer(base64url) {
  const base64 = normalizeBase64(base64url);
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes.buffer;
}

export function bufferToBase64url(buffer) {
  if (!buffer) return "";

  const bytes =
    buffer instanceof Uint8Array
      ? buffer
      : ArrayBuffer.isView(buffer)
        ? new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength)
        : new Uint8Array(buffer);
  let binary = "";

  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }

  return window
    .btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function mapCredentialDescriptor(descriptor) {
  if (!descriptor?.id) return descriptor;

  return {
    ...descriptor,
    id: base64urlToBuffer(descriptor.id),
  };
}

function getPublicKeyOptions(options) {
  if (!options || typeof options !== "object") return options;
  return options.publicKey ?? options;
}

export function parseCreationOptions(options) {
  const publicKey = getPublicKeyOptions(options);

  if (!publicKey?.challenge || !publicKey?.user?.id) return publicKey;

  return {
    ...publicKey,
    challenge: base64urlToBuffer(publicKey.challenge),
    user: {
      ...publicKey.user,
      id: base64urlToBuffer(publicKey.user.id),
    },
    excludeCredentials: Array.isArray(publicKey.excludeCredentials)
      ? publicKey.excludeCredentials.map(mapCredentialDescriptor)
      : [],
  };
}

export function parseRequestOptions(options) {
  const publicKey = getPublicKeyOptions(options);

  if (!publicKey?.challenge) return publicKey;

  return {
    ...publicKey,
    challenge: base64urlToBuffer(publicKey.challenge),
    allowCredentials: Array.isArray(publicKey.allowCredentials)
      ? publicKey.allowCredentials.map(mapCredentialDescriptor)
      : [],
  };
}

function serializeAuthenticatorResponse(response) {
  if (!response) return response;

  const serialized = {
    clientDataJSON: bufferToBase64url(response.clientDataJSON),
  };

  if (response.attestationObject) {
    serialized.attestationObject = bufferToBase64url(response.attestationObject);
  }

  if (response.authenticatorData) {
    serialized.authenticatorData = bufferToBase64url(response.authenticatorData);
  }

  if (response.signature) {
    serialized.signature = bufferToBase64url(response.signature);
  }

  if (response.userHandle) {
    serialized.userHandle = bufferToBase64url(response.userHandle);
  }

  if (typeof response.getTransports === "function") {
    serialized.transports = response.getTransports();
  }

  return serialized;
}

export function publicKeyCredentialToJSON(credential) {
  if (!credential) return credential;

  return {
    id: credential.id,
    rawId: bufferToBase64url(credential.rawId),
    type: credential.type,
    authenticatorAttachment: credential.authenticatorAttachment ?? null,
    response: serializeAuthenticatorResponse(credential.response),
    clientExtensionResults:
      typeof credential.getClientExtensionResults === "function"
        ? credential.getClientExtensionResults()
        : {},
  };
}

export function ensureWebAuthnSupport() {
  if (
    typeof window === "undefined" ||
    !window.PublicKeyCredential ||
    !navigator?.credentials
  ) {
    throw new Error("Este navegador no soporta WebAuthn.");
  }
}

export function buildCredentialNickname(usuario) {
  if (!usuario) return "Dispositivo Kionet";

  const parts = [
    usuario.nombre,
    usuario.apellido_paterno,
    usuario.apellido_materno,
    usuario.employeenumber,
  ].filter(Boolean);

  return parts.length ? parts.join(" ") : "Dispositivo Kionet";
}

export function buildRegistrationPayload(options, usuario) {
  const publicKey = parseCreationOptions(options);

  if (!publicKey?.user) {
    publicKey.user = {};
  }

  if (!publicKey.user.name && usuario?.employeenumber) {
    publicKey.user.name = String(usuario.employeenumber);
  }

  if (!publicKey.user.displayName) {
    publicKey.user.displayName = buildCredentialNickname(usuario);
  }

  return publicKey;
}

export function buildAuthenticationPayload(options) {
  return parseRequestOptions(options);
}
