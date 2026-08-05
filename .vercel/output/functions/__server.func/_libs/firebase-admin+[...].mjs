import { a as __toCommonJS, i as __require, n as __esmMin, o as __toESM, r as __exportAll, t as __commonJSMin } from "../_runtime.mjs";
import { i as require_jws, r as require_fast_deep_equal, t as require_src$1 } from "./@google-cloud/firestore+[...].mjs";
import { n as require_src$2 } from "./@google/genai.mjs";
import { t as require_main } from "./fastify__busboy.mjs";
import { a as require_ms, i as require_src$3, t as require_src$4 } from "./@google-cloud/storage.mjs";
//#region node_modules/firebase-admin/lib/utils/error.js
/*! firebase-admin v14.2.0 */
var require_error$4 = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2017 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.FirebaseError = void 0;
	exports.toHttpResponse = toHttpResponse;
	/**
	* Maps a RequestResponse to a clean HttpResponse, preserving raw text if not JSON.
	*
	* @param resp - The RequestResponse to map.
	* @returns A clean HttpResponse object.
	* @internal
	*/
	function toHttpResponse(resp) {
		return {
			status: resp.status,
			headers: resp.headers,
			data: resp.isJson() ? resp.data : resp.text
		};
	}
	/**
	* Firebase error code structure. This extends Error.
	*/
	var FirebaseError = class extends Error {
		/**
		* @param errorInfo - The error information (code and message).
		*/
		constructor(errorInfo) {
			super(errorInfo.message);
			this.code = errorInfo.code;
			if (errorInfo.cause !== void 0) this.cause = errorInfo.cause;
			if (errorInfo.httpResponse !== void 0) this.httpResponse = errorInfo.httpResponse;
		}
		/** {@inheritDoc FirebaseError.hasCode} */
		hasCode(code) {
			if (this.code === code) return true;
			return this.codePrefix != null && this.code === `${this.codePrefix}/${code}`;
		}
		/** @returns The object representation of the error. */
		toJSON() {
			const json = {
				code: this.code,
				message: this.message
			};
			if (this.httpResponse) json.httpResponse = {
				status: this.httpResponse.status,
				headers: this.httpResponse.headers,
				data: this.httpResponse.data
			};
			if (this.cause) {
				json.cause = {
					name: this.cause.name || "Error",
					message: this.cause.message || String(this.cause),
					stack: this.cause.stack
				};
				if ("errors" in this.cause && Array.isArray(this.cause.errors)) json.cause.errors = this.cause.errors.map((e) => {
					if (e instanceof Error) return {
						name: e.name,
						message: e.message,
						stack: e.stack
					};
					return String(e);
				});
			}
			return json;
		}
	};
	exports.FirebaseError = FirebaseError;
}));
//#endregion
//#region node_modules/firebase-admin/lib/app/error.js
/*! firebase-admin v14.2.0 */
var require_error$3 = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* Copyright 2026 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.AppErrorCode = exports.FirebaseAppError = void 0;
	var error_1 = require_error$4();
	/**
	* Firebase App error code structure. This extends `FirebaseError`.
	*/
	var FirebaseAppError = class extends error_1.FirebaseError {
		/**
		* @param info - The error code info.
		* @param message - The error message. This will override the default message if provided.
		*/
		constructor(info, message) {
			super({
				code: `app/${info.code}`,
				message: message || info.message,
				httpResponse: info.httpResponse,
				cause: info.cause
			});
			/** @internal */
			this.codePrefix = "app";
		}
	};
	exports.FirebaseAppError = FirebaseAppError;
	/**
	* The constant mapping for valid App client error codes.
	*/
	exports.AppErrorCode = {
		APP_DELETED: "app-deleted",
		DUPLICATE_APP: "duplicate-app",
		INVALID_ARGUMENT: "invalid-argument",
		INTERNAL_ERROR: "internal-error",
		INVALID_APP_NAME: "invalid-app-name",
		INVALID_APP_OPTIONS: "invalid-app-options",
		INVALID_CREDENTIAL: "invalid-credential",
		NETWORK_ERROR: "network-error",
		NETWORK_TIMEOUT: "network-timeout",
		NO_APP: "no-app",
		UNABLE_TO_PARSE_RESPONSE: "unable-to-parse-response"
	};
}));
//#endregion
//#region node_modules/firebase-admin/lib/utils/validator.js
/*! firebase-admin v14.2.0 */
var require_validator = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2017 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.isBuffer = isBuffer;
	exports.isArray = isArray;
	exports.isNonEmptyArray = isNonEmptyArray;
	exports.isBoolean = isBoolean;
	exports.isNumber = isNumber;
	exports.isString = isString;
	exports.isBase64String = isBase64String;
	exports.isNonEmptyString = isNonEmptyString;
	exports.isObject = isObject;
	exports.isNonNullObject = isNonNullObject;
	exports.isUid = isUid;
	exports.isPassword = isPassword;
	exports.isEmail = isEmail;
	exports.isPhoneNumber = isPhoneNumber;
	exports.isISODateString = isISODateString;
	exports.isUTCDateString = isUTCDateString;
	exports.isURL = isURL;
	exports.isTopic = isTopic;
	exports.isTaskId = isTaskId;
	/**
	* Validates that a value is a byte buffer.
	*
	* @param value - The value to validate.
	* @returns Whether the value is byte buffer or not.
	*/
	function isBuffer(value) {
		return value instanceof Buffer;
	}
	/**
	* Validates that a value is an array.
	*
	* @param value - The value to validate.
	* @returns Whether the value is an array or not.
	*/
	function isArray(value) {
		return Array.isArray(value);
	}
	/**
	* Validates that a value is a non-empty array.
	*
	* @param value - The value to validate.
	* @returns Whether the value is a non-empty array or not.
	*/
	function isNonEmptyArray(value) {
		return isArray(value) && value.length !== 0;
	}
	/**
	* Validates that a value is a boolean.
	*
	* @param value - The value to validate.
	* @returns Whether the value is a boolean or not.
	*/
	function isBoolean(value) {
		return typeof value === "boolean";
	}
	/**
	* Validates that a value is a number.
	*
	* @param value - The value to validate.
	* @returns Whether the value is a number or not.
	*/
	function isNumber(value) {
		return typeof value === "number" && !isNaN(value);
	}
	/**
	* Validates that a value is a string.
	*
	* @param value - The value to validate.
	* @returns Whether the value is a string or not.
	*/
	function isString(value) {
		return typeof value === "string";
	}
	/**
	* Validates that a value is a base64 string.
	*
	* @param value - The value to validate.
	* @returns Whether the value is a base64 string or not.
	*/
	function isBase64String(value) {
		if (!isString(value)) return false;
		return /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value);
	}
	/**
	* Validates that a value is a non-empty string.
	*
	* @param value - The value to validate.
	* @returns Whether the value is a non-empty string or not.
	*/
	function isNonEmptyString(value) {
		return isString(value) && value !== "";
	}
	/**
	* Validates that a value is a nullable object.
	*
	* @param value - The value to validate.
	* @returns Whether the value is an object or not.
	*/
	function isObject(value) {
		return typeof value === "object" && !isArray(value);
	}
	/**
	* Validates that a value is a non-null object.
	*
	* @param value - The value to validate.
	* @returns Whether the value is a non-null object or not.
	*/
	function isNonNullObject(value) {
		return isObject(value) && value !== null;
	}
	/**
	* Validates that a string is a valid Firebase Auth uid.
	*
	* @param uid - The string to validate.
	* @returns Whether the string is a valid Firebase Auth uid.
	*/
	function isUid(uid) {
		return typeof uid === "string" && uid.length > 0 && uid.length <= 128;
	}
	/**
	* Validates that a string is a valid Firebase Auth password.
	*
	* @param password - The password string to validate.
	* @returns Whether the string is a valid Firebase Auth password.
	*/
	function isPassword(password) {
		return typeof password === "string" && password.length >= 6;
	}
	/**
	* Validates that a string is a valid email.
	*
	* @param email - The string to validate.
	* @returns Whether the string is valid email or not.
	*/
	function isEmail(email) {
		if (typeof email !== "string") return false;
		return /^[^@]+@[^@]+$/.test(email);
	}
	/**
	* Validates that a string is a valid phone number.
	*
	* @param phoneNumber - The string to validate.
	* @returns Whether the string is a valid phone number or not.
	*/
	function isPhoneNumber(phoneNumber) {
		if (typeof phoneNumber !== "string") return false;
		return /^\+/.test(phoneNumber) && /[\da-zA-Z]+/.test(phoneNumber);
	}
	/**
	* Validates that a string is a valid ISO date string.
	*
	* @param dateString - The string to validate.
	* @returns Whether the string is a valid ISO date string.
	*/
	function isISODateString(dateString) {
		try {
			return isNonEmptyString(dateString) && new Date(dateString).toISOString() === dateString;
		} catch (e) {
			return false;
		}
	}
	/**
	* Validates that a string is a valid UTC date string.
	*
	* @param dateString - The string to validate.
	* @returns Whether the string is a valid UTC date string.
	*/
	function isUTCDateString(dateString) {
		try {
			return isNonEmptyString(dateString) && new Date(dateString).toUTCString() === dateString;
		} catch (e) {
			return false;
		}
	}
	/**
	* Validates that a string is a valid web URL.
	*
	* @param urlStr - The string to validate.
	* @returns Whether the string is valid web URL or not.
	*/
	function isURL(urlStr) {
		if (typeof urlStr !== "string") return false;
		if (/[^a-z0-9:/?#[\]@!$&'()*+,;=.\-_~%]/i.test(urlStr)) return false;
		try {
			const uri = new URL(urlStr);
			const scheme = uri.protocol;
			if (scheme !== "http:" && scheme !== "https:") return false;
			const hostname = uri.hostname;
			if (!/^[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)*$/.test(hostname)) {
				if (!/^\[[a-fA-F0-9:.]+\]$/.test(hostname)) return false;
			}
			const pathnameRe = /^(\/[\w\-.~!$'()*+,;=:@%]+)*\/?$/;
			const pathname = uri.pathname;
			if (pathname && pathname !== "/" && !pathnameRe.test(pathname)) return false;
			return true;
		} catch (e) {
			return false;
		}
	}
	/**
	* Validates that the provided topic is a valid FCM topic name.
	*
	* @param topic - The topic to validate.
	* @returns Whether the provided topic is a valid FCM topic name.
	*/
	function isTopic(topic) {
		if (typeof topic !== "string") return false;
		return /^(\/topics\/)?(private\/)?[a-zA-Z0-9-_.~%]+$/.test(topic);
	}
	/**
	* Validates that the provided string can be used as a task ID
	* for Cloud Tasks.
	*
	* @param taskId - the task ID to validate.
	* @returns Whether the provided task ID is valid.
	*/
	function isTaskId(taskId) {
		if (typeof taskId !== "string") return false;
		return /^[A-Za-z0-9_-]+$/.test(taskId);
	}
}));
//#endregion
//#region node_modules/firebase-admin/lib/app/credential-internal.js
/*! firebase-admin v14.2.0 */
var require_credential_internal = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2020 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.ImpersonatedServiceAccountCredential = exports.RefreshTokenCredential = exports.ServiceAccountCredential = exports.ApplicationDefaultCredential = void 0;
	exports.isApplicationDefault = isApplicationDefault;
	exports.getApplicationDefault = getApplicationDefault;
	var fs$1 = __require("fs");
	var node_crypto_1 = __require("node:crypto");
	var google_auth_library_1 = require_src$2();
	var error_1 = require_error$3();
	var util = require_validator();
	var SCOPES = [
		"https://www.googleapis.com/auth/cloud-platform",
		"https://www.googleapis.com/auth/firebase.database",
		"https://www.googleapis.com/auth/firebase.messaging",
		"https://www.googleapis.com/auth/identitytoolkit",
		"https://www.googleapis.com/auth/userinfo.email"
	];
	/**
	* Implementation of ADC that uses google-auth-library-nodejs.
	*/
	var ApplicationDefaultCredential = class {
		constructor(httpAgent) {
			this.googleAuth = new google_auth_library_1.GoogleAuth({
				scopes: SCOPES,
				clientOptions: { transporterOptions: { agent: httpAgent } }
			});
		}
		async getAccessToken() {
			if (!this.authClient) this.authClient = await this.googleAuth.getClient();
			await this.authClient.getAccessToken();
			const credentials = this.authClient.credentials;
			this.quotaProjectId = this.authClient.quotaProjectId;
			return populateCredential(credentials);
		}
		async getProjectId() {
			if (!this.projectId) this.projectId = await this.googleAuth.getProjectId();
			return Promise.resolve(this.projectId);
		}
		getQuotaProjectId() {
			if (!this.quotaProjectId) this.quotaProjectId = this.authClient?.quotaProjectId;
			return this.quotaProjectId;
		}
		async isComputeEngineCredential() {
			if (!this.authClient) this.authClient = await this.googleAuth.getClient();
			return Promise.resolve(this.authClient instanceof google_auth_library_1.Compute);
		}
		/**
		* getIDToken returns a OIDC token from the compute metadata service
		* that can be used to make authenticated calls to audience
		* @param audience the URL the returned ID token will be used to call.
		*/
		async getIDToken(audience) {
			if (await this.isComputeEngineCredential()) return this.authClient.fetchIdToken(audience);
			else throw new error_1.FirebaseAppError({
				code: error_1.AppErrorCode.INVALID_CREDENTIAL,
				message: "Credentials type should be Compute Engine Credentials."
			});
		}
		async getServiceAccountEmail() {
			if (this.accountId) return Promise.resolve(this.accountId);
			const { client_email: clientEmail } = await this.googleAuth.getCredentials();
			this.accountId = clientEmail ?? "";
			return Promise.resolve(this.accountId);
		}
	};
	exports.ApplicationDefaultCredential = ApplicationDefaultCredential;
	/**
	* Implementation of Credential that uses a service account.
	*/
	var ServiceAccountCredential = class {
		/**
		* Creates a new ServiceAccountCredential from the given parameters.
		*
		* @param serviceAccountPathOrObject - Service account json object or path to a service account json file.
		* @param httpAgent - Optional http.Agent to use when calling the remote token server.
		* @param implicit - An optional boolean indicating whether this credential was implicitly discovered from the
		*   environment, as opposed to being explicitly specified by the developer.
		*
		* @constructor
		*/
		constructor(serviceAccountPathOrObject, httpAgent, implicit = false) {
			this.serviceAccountPathOrObject = serviceAccountPathOrObject;
			this.httpAgent = httpAgent;
			this.implicit = implicit;
			const serviceAccount = typeof serviceAccountPathOrObject === "string" ? ServiceAccount.fromPath(serviceAccountPathOrObject) : new ServiceAccount(serviceAccountPathOrObject);
			this.projectId = serviceAccount.projectId;
			this.privateKey = serviceAccount.privateKey;
			this.clientEmail = serviceAccount.clientEmail;
		}
		getGoogleAuth() {
			if (this.googleAuth) return this.googleAuth;
			const { auth, client } = populateGoogleAuth(this.serviceAccountPathOrObject, this.httpAgent);
			this.googleAuth = auth;
			this.authClient = client;
			return this.googleAuth;
		}
		async getAccessToken() {
			const googleAuth = this.getGoogleAuth();
			if (this.authClient === void 0) this.authClient = await googleAuth.getClient();
			await this.authClient.getAccessToken();
			const credentials = this.authClient.credentials;
			return populateCredential(credentials);
		}
	};
	exports.ServiceAccountCredential = ServiceAccountCredential;
	/**
	* A struct containing the properties necessary to use service account JSON credentials.
	*/
	var ServiceAccount = class ServiceAccount {
		static fromPath(filePath) {
			try {
				return new ServiceAccount(JSON.parse(fs$1.readFileSync(filePath, "utf8")));
			} catch (error) {
				throw new error_1.FirebaseAppError({
					code: error_1.AppErrorCode.INVALID_CREDENTIAL,
					message: `Failed to parse service account json file: ${error.message}`,
					cause: error
				});
			}
		}
		constructor(json) {
			if (!util.isNonNullObject(json)) throw new error_1.FirebaseAppError({
				code: error_1.AppErrorCode.INVALID_CREDENTIAL,
				message: "Service account must be an object."
			});
			copyAttr(this, json, "projectId", "project_id");
			copyAttr(this, json, "privateKey", "private_key");
			copyAttr(this, json, "clientEmail", "client_email");
			let errorMessage;
			if (!util.isNonEmptyString(this.projectId)) errorMessage = "Service account object must contain a string \"project_id\" property.";
			else if (!util.isNonEmptyString(this.privateKey)) errorMessage = "Service account object must contain a string \"private_key\" property.";
			else if (!util.isNonEmptyString(this.clientEmail)) errorMessage = "Service account object must contain a string \"client_email\" property.";
			if (typeof errorMessage !== "undefined") throw new error_1.FirebaseAppError({
				code: error_1.AppErrorCode.INVALID_CREDENTIAL,
				message: errorMessage
			});
			try {
				(0, node_crypto_1.createPrivateKey)(this.privateKey);
			} catch (error) {
				throw new error_1.FirebaseAppError({
					code: error_1.AppErrorCode.INVALID_CREDENTIAL,
					message: "Failed to parse private key.",
					cause: error
				});
			}
		}
	};
	/**
	* Implementation of Credential that gets access tokens from refresh tokens.
	*/
	var RefreshTokenCredential = class {
		/**
		* Creates a new RefreshTokenCredential from the given parameters.
		*
		* @param refreshTokenPathOrObject - Refresh token json object or path to a refresh token
		*   (user credentials) json file.
		* @param httpAgent - Optional http.Agent to use when calling the remote token server.
		* @param implicit - An optinal boolean indicating whether this credential was implicitly
		*   discovered from the environment, as opposed to being explicitly specified by the developer.
		*
		* @constructor
		*/
		constructor(refreshTokenPathOrObject, httpAgent, implicit = false) {
			this.refreshTokenPathOrObject = refreshTokenPathOrObject;
			this.httpAgent = httpAgent;
			this.implicit = implicit;
			typeof refreshTokenPathOrObject === "string" ? RefreshToken.validateFromPath(refreshTokenPathOrObject) : RefreshToken.validateFromJSON(refreshTokenPathOrObject);
		}
		getGoogleAuth() {
			if (this.googleAuth) return this.googleAuth;
			const { auth, client } = populateGoogleAuth(this.refreshTokenPathOrObject, this.httpAgent);
			this.googleAuth = auth;
			this.authClient = client;
			return this.googleAuth;
		}
		async getAccessToken() {
			const googleAuth = this.getGoogleAuth();
			if (this.authClient === void 0) this.authClient = await googleAuth.getClient();
			await this.authClient.getAccessToken();
			const credentials = this.authClient.credentials;
			return populateCredential(credentials);
		}
	};
	exports.RefreshTokenCredential = RefreshTokenCredential;
	var RefreshToken = class RefreshToken {
		static validateFromPath(filePath) {
			try {
				RefreshToken.validateFromJSON(JSON.parse(fs$1.readFileSync(filePath, "utf8")));
			} catch (error) {
				throw new error_1.FirebaseAppError({
					code: error_1.AppErrorCode.INVALID_CREDENTIAL,
					message: "Failed to parse refresh token file.",
					cause: error
				});
			}
		}
		static validateFromJSON(json) {
			const creds = {
				clientId: "",
				clientSecret: "",
				refreshToken: "",
				type: ""
			};
			copyAttr(creds, json, "clientId", "client_id");
			copyAttr(creds, json, "clientSecret", "client_secret");
			copyAttr(creds, json, "refreshToken", "refresh_token");
			copyAttr(creds, json, "type", "type");
			let errorMessage;
			if (!util.isNonEmptyString(creds.clientId)) errorMessage = "Refresh token must contain a \"client_id\" property.";
			else if (!util.isNonEmptyString(creds.clientSecret)) errorMessage = "Refresh token must contain a \"client_secret\" property.";
			else if (!util.isNonEmptyString(creds.refreshToken)) errorMessage = "Refresh token must contain a \"refresh_token\" property.";
			else if (!util.isNonEmptyString(creds.type)) errorMessage = "Refresh token must contain a \"type\" property.";
			if (typeof errorMessage !== "undefined") throw new error_1.FirebaseAppError({
				code: error_1.AppErrorCode.INVALID_CREDENTIAL,
				message: errorMessage
			});
		}
	};
	/**
	* Implementation of Credential that uses impersonated service account.
	*/
	var ImpersonatedServiceAccountCredential = class {
		/**
		* Creates a new ImpersonatedServiceAccountCredential from the given parameters.
		*
		* @param impersonatedServiceAccountPathOrObject - Impersonated Service account json object or
		* path to a service account json file.
		* @param httpAgent - Optional http.Agent to use when calling the remote token server.
		* @param implicit - An optional boolean indicating whether this credential was implicitly
		*   discovered from the environment, as opposed to being explicitly specified by the developer.
		*
		* @constructor
		*/
		constructor(impersonatedServiceAccountPathOrObject, httpAgent, implicit = false) {
			this.impersonatedServiceAccountPathOrObject = impersonatedServiceAccountPathOrObject;
			this.httpAgent = httpAgent;
			this.implicit = implicit;
			typeof impersonatedServiceAccountPathOrObject === "string" ? ImpersonatedServiceAccount.validateFromPath(impersonatedServiceAccountPathOrObject) : ImpersonatedServiceAccount.validateFromJSON(impersonatedServiceAccountPathOrObject);
		}
		getGoogleAuth() {
			if (this.googleAuth) return this.googleAuth;
			const { auth, client } = populateGoogleAuth(this.impersonatedServiceAccountPathOrObject, this.httpAgent);
			this.googleAuth = auth;
			this.authClient = client;
			return this.googleAuth;
		}
		async getAccessToken() {
			const googleAuth = this.getGoogleAuth();
			if (this.authClient === void 0) this.authClient = await googleAuth.getClient();
			await this.authClient.getAccessToken();
			const credentials = this.authClient.credentials;
			return populateCredential(credentials);
		}
	};
	exports.ImpersonatedServiceAccountCredential = ImpersonatedServiceAccountCredential;
	/**
	* A helper class to validate the properties necessary to use impersonated service account credentials.
	*/
	var ImpersonatedServiceAccount = class ImpersonatedServiceAccount {
		static validateFromPath(filePath) {
			try {
				ImpersonatedServiceAccount.validateFromJSON(JSON.parse(fs$1.readFileSync(filePath, "utf8")));
			} catch (error) {
				throw new error_1.FirebaseAppError({
					code: error_1.AppErrorCode.INVALID_CREDENTIAL,
					message: "Failed to parse impersonated service account file.",
					cause: error
				});
			}
		}
		static validateFromJSON(json) {
			const { client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, type } = json["source_credentials"];
			let errorMessage;
			if (!util.isNonEmptyString(clientId)) errorMessage = "Impersonated Service Account must contain a \"source_credentials.client_id\" property.";
			else if (!util.isNonEmptyString(clientSecret)) errorMessage = "Impersonated Service Account must contain a \"source_credentials.client_secret\" property.";
			else if (!util.isNonEmptyString(refreshToken)) errorMessage = "Impersonated Service Account must contain a \"source_credentials.refresh_token\" property.";
			else if (!util.isNonEmptyString(type)) errorMessage = "Impersonated Service Account must contain a \"source_credentials.type\" property.";
			if (typeof errorMessage !== "undefined") throw new error_1.FirebaseAppError({
				code: error_1.AppErrorCode.INVALID_CREDENTIAL,
				message: errorMessage
			});
		}
	};
	/**
	* Checks if the given credential was loaded via the application default credentials mechanism.
	*
	* @param credential - The credential instance to check.
	*/
	function isApplicationDefault(credential) {
		return credential instanceof ApplicationDefaultCredential || credential instanceof RefreshTokenCredential && credential.implicit;
	}
	function getApplicationDefault(httpAgent) {
		return new ApplicationDefaultCredential(httpAgent);
	}
	/**
	* Copies the specified property from one object to another.
	*
	* If no property exists by the given "key", looks for a property identified by "alt", and copies it instead.
	* This can be used to implement behaviors such as "copy property myKey or my_key".
	*
	* @param to - Target object to copy the property into.
	* @param from - Source object to copy the property from.
	* @param key - Name of the property to copy.
	* @param alt - Alternative name of the property to copy.
	*/
	function copyAttr(to, from, key, alt) {
		const tmp = from[key] || from[alt];
		if (typeof tmp !== "undefined") to[key] = tmp;
	}
	/**
	* Populate google-auth-library GoogleAuth credentials type.
	*/
	function populateGoogleAuth(keyFile, httpAgent) {
		let client;
		const auth = new google_auth_library_1.GoogleAuth({
			scopes: SCOPES,
			clientOptions: { transporterOptions: { agent: httpAgent } },
			keyFile: typeof keyFile === "string" ? keyFile : void 0
		});
		if (typeof keyFile === "object") {
			if (!util.isNonNullObject(keyFile)) throw new error_1.FirebaseAppError({
				code: error_1.AppErrorCode.INVALID_CREDENTIAL,
				message: "Service account must be an object."
			});
			copyAttr(keyFile, keyFile, "project_id", "projectId");
			copyAttr(keyFile, keyFile, "private_key", "privateKey");
			copyAttr(keyFile, keyFile, "client_email", "clientEmail");
			client = auth.fromJSON(keyFile);
		}
		return {
			auth,
			client
		};
	}
	/**
	* Populate GoogleOAuthAccessToken credentials from google-auth-library Credentials type.
	*/
	function populateCredential(credentials) {
		const accessToken = credentials?.access_token;
		const expiryDate = credentials?.expiry_date;
		if (typeof accessToken !== "string") throw new error_1.FirebaseAppError({
			code: error_1.AppErrorCode.INVALID_CREDENTIAL,
			message: "Failed to parse Google auth credential: access_token must be a non empty string."
		});
		if (typeof expiryDate !== "number") throw new error_1.FirebaseAppError({
			code: error_1.AppErrorCode.INVALID_CREDENTIAL,
			message: "Failed to parse Google auth credential: Invalid expiry_date."
		});
		return {
			...credentials,
			access_token: accessToken,
			expires_in: Math.floor((expiryDate - (/* @__PURE__ */ new Date()).getTime()) / 1e3)
		};
	}
}));
//#endregion
//#region node_modules/firebase-admin/package.json
var package_exports = /* @__PURE__ */ __exportAll({
	author: () => author,
	default: () => package_default,
	dependencies: () => dependencies,
	description: () => description,
	devDependencies: () => devDependencies,
	engines: () => engines,
	exports: () => exports$1,
	files: () => files,
	homepage: () => homepage,
	keywords: () => keywords,
	license: () => license,
	main: () => main,
	name: () => name,
	nyc: () => nyc,
	optionalDependencies: () => optionalDependencies,
	repository: () => repository,
	scripts: () => scripts,
	types: () => types,
	typesVersions: () => typesVersions,
	version: () => version
});
var name, version, description, author, license, homepage, engines, scripts, nyc, keywords, repository, main, files, types, typesVersions, exports$1, dependencies, optionalDependencies, devDependencies, package_default;
var init_package = __esmMin((() => {
	name = "firebase-admin";
	version = "14.2.0";
	description = "Firebase admin SDK for Node.js";
	author = "Firebase <firebase-support@google.com> (https://firebase.google.com/)";
	license = "Apache-2.0";
	homepage = "https://firebase.google.com/";
	engines = { "node": ">=22" };
	scripts = {
		"build": "gulp build",
		"build:tests": "gulp compile_test",
		"prepare": "npm run build && npm run esm-wrap",
		"lint": "run-p lint:src lint:test",
		"test": "run-s lint test:unit",
		"integration": "run-s build test:integration",
		"test:unit": "mocha test/unit/*.spec.ts --require ts-node/register",
		"test:integration": "mocha test/integration/*.ts --slow 5000 --timeout 20000 --require ts-node/register",
		"test:coverage": "nyc npm run test:unit",
		"lint:src": "eslint src/",
		"lint:src:fix": "eslint src/ --fix",
		"lint:test": "eslint test/",
		"lint:test:fix": "eslint test/ --fix",
		"apidocs": "run-s api-extractor:local api-documenter",
		"api-extractor": "node generate-reports.js",
		"api-extractor:local": "npm run build && node generate-reports.js --local",
		"esm-wrap": "node generate-esm-wrapper.js",
		"api-documenter": "run-s api-documenter:markdown api-documenter:toc api-documenter:post",
		"api-documenter:markdown": "api-documenter-fire markdown --input temp --output docgen/markdown -s --project admin",
		"api-documenter:toc": "api-documenter-fire toc --input temp --output docgen/markdown -p /docs/reference/admin/node -s",
		"api-documenter:post": "node docgen/post-process.js"
	};
	nyc = {
		"extension": [".ts"],
		"include": ["src"],
		"exclude": ["**/*.d.ts"],
		"all": true
	};
	keywords = [
		"admin",
		"database",
		"Firebase",
		"realtime",
		"authentication"
	];
	repository = {
		"type": "git",
		"url": "https://github.com/firebase/firebase-admin-node"
	};
	main = "lib/index.js";
	files = [
		"lib/",
		"LICENSE",
		"README.md",
		"package.json"
	];
	types = "./lib/index.d.ts";
	typesVersions = { "*": {
		"app": ["lib/app"],
		"app-check": ["lib/app-check"],
		"auth": ["lib/auth"],
		"phone-number-verification": ["lib/phone-number-verification"],
		"eventarc": ["lib/eventarc"],
		"extensions": ["lib/extensions"],
		"database": ["lib/database"],
		"data-connect": ["lib/data-connect"],
		"firestore": ["lib/firestore"],
		"functions": ["lib/functions"],
		"installations": ["lib/installations"],
		"machine-learning": ["lib/machine-learning"],
		"messaging": ["lib/messaging"],
		"project-management": ["lib/project-management"],
		"remote-config": ["lib/remote-config"],
		"security-rules": ["lib/security-rules"],
		"storage": ["lib/storage"]
	} };
	exports$1 = {
		".": "./lib/index.js",
		"./app": {
			"types": "./lib/app/index.d.ts",
			"require": "./lib/app/index.js",
			"import": "./lib/esm/app/index.js"
		},
		"./app-check": {
			"types": "./lib/app-check/index.d.ts",
			"require": "./lib/app-check/index.js",
			"import": "./lib/esm/app-check/index.js"
		},
		"./auth": {
			"types": "./lib/auth/index.d.ts",
			"require": "./lib/auth/index.js",
			"import": "./lib/esm/auth/index.js"
		},
		"./phone-number-verification": {
			"types": "./lib/phone-number-verification/index.d.ts",
			"require": "./lib/phone-number-verification/index.js",
			"import": "./lib/esm/phone-number-verification/index.js"
		},
		"./database": {
			"types": "./lib/database/index.d.ts",
			"require": "./lib/database/index.js",
			"import": "./lib/esm/database/index.js"
		},
		"./data-connect": {
			"types": "./lib/data-connect/index.d.ts",
			"require": "./lib/data-connect/index.js",
			"import": "./lib/esm/data-connect/index.js"
		},
		"./eventarc": {
			"types": "./lib/eventarc/index.d.ts",
			"require": "./lib/eventarc/index.js",
			"import": "./lib/esm/eventarc/index.js"
		},
		"./extensions": {
			"types": "./lib/extensions/index.d.ts",
			"require": "./lib/extensions/index.js",
			"import": "./lib/esm/extensions/index.js"
		},
		"./firestore": {
			"types": "./lib/firestore/index.d.ts",
			"require": "./lib/firestore/index.js",
			"import": "./lib/esm/firestore/index.js"
		},
		"./functions": {
			"types": "./lib/functions/index.d.ts",
			"require": "./lib/functions/index.js",
			"import": "./lib/esm/functions/index.js"
		},
		"./installations": {
			"types": "./lib/installations/index.d.ts",
			"require": "./lib/installations/index.js",
			"import": "./lib/esm/installations/index.js"
		},
		"./machine-learning": {
			"types": "./lib/machine-learning/index.d.ts",
			"require": "./lib/machine-learning/index.js",
			"import": "./lib/esm/machine-learning/index.js"
		},
		"./messaging": {
			"types": "./lib/messaging/index.d.ts",
			"require": "./lib/messaging/index.js",
			"import": "./lib/esm/messaging/index.js"
		},
		"./project-management": {
			"types": "./lib/project-management/index.d.ts",
			"require": "./lib/project-management/index.js",
			"import": "./lib/esm/project-management/index.js"
		},
		"./remote-config": {
			"types": "./lib/remote-config/index.d.ts",
			"require": "./lib/remote-config/index.js",
			"import": "./lib/esm/remote-config/index.js"
		},
		"./security-rules": {
			"types": "./lib/security-rules/index.d.ts",
			"require": "./lib/security-rules/index.js",
			"import": "./lib/esm/security-rules/index.js"
		},
		"./storage": {
			"types": "./lib/storage/index.d.ts",
			"require": "./lib/storage/index.js",
			"import": "./lib/esm/storage/index.js"
		}
	};
	dependencies = {
		"@fastify/busboy": "^3.0.0",
		"@firebase/database-compat": "^2.1.4",
		"@firebase/database-types": "^1.0.20",
		"fast-deep-equal": "^3.1.1",
		"google-auth-library": "^10.6.2",
		"jsonwebtoken": "^9.0.0",
		"jwks-rsa": "^4.0.1"
	};
	optionalDependencies = {
		"@google-cloud/firestore": "^8.6.0",
		"@google-cloud/storage": "^7.19.0"
	};
	devDependencies = {
		"@eslint/js": "^10.0.1",
		"@firebase/api-documenter": "^0.5.0",
		"@firebase/app-compat": "^0.5.12",
		"@firebase/auth-compat": "^0.6.6",
		"@firebase/auth-types": "^0.13.1",
		"@microsoft/api-extractor": "^7.11.2",
		"@types/bcrypt": "^6.0.0",
		"@types/chai": "^4.0.0",
		"@types/chai-as-promised": "^7.1.0",
		"@types/firebase-token-generator": "^2.0.28",
		"@types/jsonwebtoken": "8.5.9",
		"@types/lodash": "^4.14.104",
		"@types/minimist": "^1.2.2",
		"@types/mocha": "^10.0.0",
		"@types/nock": "^11.1.0",
		"@types/node": "^26.0.0",
		"@types/sinon": "^21.0.1",
		"@types/sinon-chai": "^3.0.0",
		"@typescript-eslint/eslint-plugin": "^8.62.0",
		"@typescript-eslint/parser": "^8.62.0",
		"bcrypt": "^6.0.0",
		"chai": "^4.2.0",
		"chai-as-promised": "^7.0.0",
		"chai-exclude": "^2.1.0",
		"chalk": "^4.1.1",
		"child-process-promise": "^2.2.1",
		"del": "^6.0.0",
		"eslint": "^10.3.0",
		"firebase-token-generator": "^2.0.0",
		"globals": "^17.6.0",
		"gulp": "^5.0.0",
		"gulp-filter": "^7.0.0",
		"gulp-header": "^2.0.9",
		"gulp-typescript": "^5.0.1",
		"http-message-parser": "^0.0.34",
		"lodash": "^4.17.15",
		"minimist": "^1.2.6",
		"mocha": "^11.0.0",
		"mz": "^2.7.0",
		"nock": "^14.0.15",
		"npm-run-all": "^4.1.5",
		"nyc": "^18.0.0",
		"run-sequence": "^2.2.1",
		"sinon": "^22.0.0",
		"sinon-chai": "^3.0.0",
		"ts-node": "^10.2.0",
		"typescript": "^5.7.3",
		"typescript-eslint": "^8.62.0",
		"yargs": "^17.0.1"
	};
	package_default = {
		name,
		version,
		description,
		author,
		license,
		homepage,
		engines,
		scripts,
		nyc,
		keywords,
		repository,
		main,
		files,
		types,
		typesVersions,
		exports: exports$1,
		dependencies,
		optionalDependencies,
		devDependencies
	};
}));
//#endregion
//#region node_modules/firebase-admin/lib/utils/index.js
/*! firebase-admin v14.2.0 */
var require_utils$2 = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2017 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.getSdkVersion = getSdkVersion;
	exports.getMetricsHeader = getMetricsHeader;
	exports.renameProperties = renameProperties;
	exports.addReadonlyGetter = addReadonlyGetter;
	exports.getExplicitProjectId = getExplicitProjectId;
	exports.findProjectId = findProjectId;
	exports.getExplicitServiceAccountEmail = getExplicitServiceAccountEmail;
	exports.findServiceAccountEmail = findServiceAccountEmail;
	exports.toWebSafeBase64 = toWebSafeBase64;
	exports.formatString = formatString;
	exports.generateUpdateMask = generateUpdateMask;
	exports.transformMillisecondsToSecondsString = transformMillisecondsToSecondsString;
	exports.parseResourceName = parseResourceName;
	var credential_internal_1 = require_credential_internal();
	var validator = require_validator();
	var sdkVersion;
	function getSdkVersion() {
		if (!sdkVersion) {
			const { version } = (init_package(), __toCommonJS(package_exports).default);
			sdkVersion = version;
		}
		return sdkVersion;
	}
	function getMetricsHeader() {
		return `gl-node/${process.versions.node} fire-admin/${getSdkVersion()}`;
	}
	/**
	* Renames properties on an object given a mapping from old to new property names.
	*
	* For example, this can be used to map underscore_cased properties to camelCase.
	*
	* @param obj - The object whose properties to rename.
	* @param keyMap - The mapping from old to new property names.
	*/
	function renameProperties(obj, keyMap) {
		Object.keys(keyMap).forEach((oldKey) => {
			if (oldKey in obj) {
				const newKey = keyMap[oldKey];
				obj[newKey] = obj[oldKey];
				delete obj[oldKey];
			}
		});
	}
	/**
	* Defines a new read-only property directly on an object and returns the object.
	*
	* @param obj - The object on which to define the property.
	* @param prop - The name of the property to be defined or modified.
	* @param value - The value associated with the property.
	*/
	function addReadonlyGetter(obj, prop, value) {
		Object.defineProperty(obj, prop, {
			value,
			writable: false,
			enumerable: true
		});
	}
	/**
	* Returns the Google Cloud project ID associated with a Firebase app, if it's explicitly
	* specified in either the Firebase app options, credentials or the local environment.
	* Otherwise returns null.
	*
	* @param app - A Firebase app to get the project ID from.
	*
	* @returns A project ID string or null.
	*/
	function getExplicitProjectId(app) {
		const options = app.options;
		if (validator.isNonEmptyString(options.projectId)) return options.projectId;
		const credential = app.options.credential;
		if (credential instanceof credential_internal_1.ServiceAccountCredential) return credential.projectId;
		const projectId = process.env.GOOGLE_CLOUD_PROJECT || process.env.GCLOUD_PROJECT;
		if (validator.isNonEmptyString(projectId)) return projectId;
		return null;
	}
	/**
	* Determines the Google Cloud project ID associated with a Firebase app. This method
	* first checks if a project ID is explicitly specified in either the Firebase app options,
	* credentials or the local environment in that order. If no explicit project ID is
	* configured, but the SDK has been initialized with ComputeEngineCredentials, this
	* method attempts to discover the project ID from the local metadata service.
	*
	* @param app - A Firebase app to get the project ID from.
	*
	* @returns A project ID string or null.
	*/
	function findProjectId(app) {
		const projectId = getExplicitProjectId(app);
		if (projectId) return Promise.resolve(projectId);
		const credential = app.options.credential;
		if (credential instanceof credential_internal_1.ApplicationDefaultCredential) return credential.getProjectId();
		return Promise.resolve(null);
	}
	/**
	* Returns the service account email associated with a Firebase app, if it's explicitly
	* specified in either the Firebase app options, credentials or the local environment.
	* Otherwise returns null.
	*
	* @param app - A Firebase app to get the service account email from.
	*
	* @returns A service account email string or null.
	*/
	function getExplicitServiceAccountEmail(app) {
		const options = app.options;
		if (validator.isNonEmptyString(options.serviceAccountId)) return options.serviceAccountId;
		const credential = app.options.credential;
		if (credential instanceof credential_internal_1.ServiceAccountCredential) return credential.clientEmail;
		return null;
	}
	/**
	* Determines the service account email associated with a Firebase app. This method first
	* checks if a service account email is explicitly specified in either the Firebase app options,
	* credentials or the local environment in that order. If no explicit service account email is
	* configured, but the SDK has been initialized with ComputeEngineCredentials, this
	* method attempts to discover the service account email from the local metadata service.
	*
	* @param app - A Firebase app to get the service account email from.
	*
	* @returns A service account email ID string or null.
	*/
	function findServiceAccountEmail(app) {
		const accountId = getExplicitServiceAccountEmail(app);
		if (accountId) return Promise.resolve(accountId);
		const credential = app.options.credential;
		if (credential instanceof credential_internal_1.ApplicationDefaultCredential) return credential.getServiceAccountEmail();
		return Promise.resolve(null);
	}
	/**
	* Encodes data using web-safe-base64.
	*
	* @param data - The raw data byte input.
	* @returns The base64-encoded result.
	*/
	function toWebSafeBase64(data) {
		return data.toString("base64").replace(/\//g, "_").replace(/\+/g, "-");
	}
	/**
	* Formats a string of form 'project/{projectId}/{api}' and replaces
	* with corresponding arguments {projectId: '1234', api: 'resource'}
	* and returns output: 'project/1234/resource'.
	*
	* @param str - The original string where the param need to be
	*     replaced.
	* @param params - The optional parameters to replace in the
	*     string.
	* @returns The resulting formatted string.
	*/
	function formatString(str, params) {
		let formatted = str;
		Object.keys(params || {}).forEach((key) => {
			formatted = formatted.replace(new RegExp("{" + key + "}", "g"), params[key]);
		});
		return formatted;
	}
	/**
	* Generates the update mask for the provided object.
	* Note this will ignore the last key with value undefined.
	*
	* @param obj - The object to generate the update mask for.
	* @param terminalPaths - The optional map of keys for maximum paths to traverse.
	*      Nested objects beyond that path will be ignored. This is useful for
	*      keys with variable object values.
	* @param root - The path so far.
	* @returns The computed update mask list.
	*/
	function generateUpdateMask(obj, terminalPaths = [], root = "") {
		const updateMask = [];
		if (!validator.isNonNullObject(obj)) return updateMask;
		for (const key in obj) if (typeof obj[key] !== "undefined") {
			const nextPath = root ? `${root}.${key}` : key;
			if (terminalPaths.indexOf(nextPath) !== -1) updateMask.push(key);
			else {
				const maskList = generateUpdateMask(obj[key], terminalPaths, nextPath);
				if (maskList.length > 0) maskList.forEach((mask) => {
					updateMask.push(`${key}.${mask}`);
				});
				else updateMask.push(key);
			}
		}
		return updateMask;
	}
	/**
	* Transforms milliseconds to a protobuf Duration type string.
	* Returns the duration in seconds with up to nine fractional
	* digits, terminated by 's'. Example: "3 seconds 0 nano seconds as 3s,
	* 3 seconds 1 nano seconds as 3.000000001s".
	*
	* @param milliseconds - The duration in milliseconds.
	* @returns The resulting formatted string in seconds with up to nine fractional
	* digits, terminated by 's'.
	*/
	function transformMillisecondsToSecondsString(milliseconds) {
		let duration;
		const seconds = Math.floor(milliseconds / 1e3);
		const nanos = Math.floor((milliseconds - seconds * 1e3) * 1e6);
		if (nanos > 0) {
			let nanoString = nanos.toString();
			while (nanoString.length < 9) nanoString = "0" + nanoString;
			duration = `${seconds}.${nanoString}s`;
		} else duration = `${seconds}s`;
		return duration;
	}
	/**
	* Parses the top level resources of a given resource name.
	* Supports both full and partial resources names, example:
	* `locations/{location}/functions/{functionName}`,
	* `projects/{project}/locations/{location}/functions/{functionName}`, or {functionName}
	* Does not support deeply nested resource names.
	*
	* @param resourceName - The resource name string.
	* @param resourceIdKey - The key of the resource name to be parsed.
	* @returns A parsed resource name object.
	*/
	function parseResourceName(resourceName, resourceIdKey) {
		if (!resourceName.includes("/")) return { resourceId: resourceName };
		const match = new RegExp(`^(projects/([^/]+)/)?locations/([^/]+)/${resourceIdKey}/([^/]+)$`).exec(resourceName);
		if (match === null) throw new Error("Invalid resource name format.");
		return {
			projectId: match[2],
			locationId: match[3],
			resourceId: match[4]
		};
	}
}));
//#endregion
//#region node_modules/firebase-admin/lib/utils/deep-copy.js
/*! firebase-admin v14.2.0 */
var require_deep_copy = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2017 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.deepCopy = deepCopy;
	exports.deepExtend = deepExtend;
	/**
	* Returns a deep copy of an object or array.
	*
	* @param value - The object or array to deep copy.
	* @returns A deep copy of the provided object or array.
	*/
	function deepCopy(value) {
		return deepExtend(void 0, value);
	}
	/**
	* Copies properties from source to target (recursively allows extension of objects and arrays).
	* Scalar values in the target are over-written. If target is undefined, an object of the
	* appropriate type will be created (and returned).
	*
	* We recursively copy all child properties of plain objects in the source - so that namespace-like
	* objects are merged.
	*
	* Note that the target can be a function, in which case the properties in the source object are
	* copied onto it as static properties of the function.
	*
	* @param target - The value which is being extended.
	* @param source - The value whose properties are extending the target.
	* @returns The target value.
	*/
	function deepExtend(target, source) {
		if (!(source instanceof Object)) return source;
		switch (source.constructor) {
			case Date: return new Date(source.getTime());
			case Object:
				if (target === void 0) target = {};
				break;
			case Array:
				target = [];
				break;
			default: return source;
		}
		for (const prop in source) {
			if (!Object.prototype.hasOwnProperty.call(source, prop)) continue;
			target[prop] = deepExtend(target[prop], source[prop]);
		}
		return target;
	}
}));
//#endregion
//#region node_modules/firebase-admin/lib/app/firebase-app.js
/*! firebase-admin v14.2.0 */
var require_firebase_app = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2017 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.FirebaseApp = exports.FirebaseAppInternals = void 0;
	var credential_internal_1 = require_credential_internal();
	var validator = require_validator();
	var deep_copy_1 = require_deep_copy();
	var error_1 = require_error$3();
	var TOKEN_EXPIRY_THRESHOLD_MILLIS = 3e5;
	/**
	* Internals of a FirebaseApp instance.
	*/
	var FirebaseAppInternals = class {
		constructor(credential_) {
			this.credential_ = credential_;
			this.tokenListeners_ = [];
			this.isRefreshing = false;
		}
		getToken(forceRefresh = false) {
			if (forceRefresh || this.shouldRefresh()) this.promiseToCachedToken_ = this.refreshToken();
			return this.promiseToCachedToken_;
		}
		getCachedToken() {
			return this.cachedToken_ || null;
		}
		refreshToken() {
			this.isRefreshing = true;
			return Promise.resolve(this.credential_.getAccessToken()).then((result) => {
				if (!validator.isNonNullObject(result) || typeof result.expires_in !== "number" || typeof result.access_token !== "string") throw new error_1.FirebaseAppError({
					code: error_1.AppErrorCode.INVALID_CREDENTIAL,
					message: `Invalid access token generated: "${JSON.stringify(result)}". Valid access tokens must be an object with the "expires_in" (number) and "access_token" (string) properties.`
				});
				const token = {
					accessToken: result.access_token,
					expirationTime: Date.now() + result.expires_in * 1e3
				};
				if (!this.cachedToken_ || this.cachedToken_.accessToken !== token.accessToken || this.cachedToken_.expirationTime !== token.expirationTime) {
					this.cachedToken_ = token;
					this.tokenListeners_.forEach((listener) => {
						listener(token.accessToken);
					});
				}
				return token;
			}).catch((error) => {
				let errorMessage = typeof error === "string" ? error : error.message;
				errorMessage = `Credential implementation provided to initializeApp() via the "credential" property failed to fetch a valid Google OAuth2 access token with the following error: "${errorMessage}".`;
				if (errorMessage.indexOf("invalid_grant") !== -1) errorMessage += " There are two likely causes: (1) your server time is not properly synced or (2) your certificate key file has been revoked. To solve (1), re-sync the time on your server. To solve (2), make sure the key ID for your key file is still present at https://console.firebase.google.com/iam-admin/serviceaccounts/project. If not, generate a new key file at https://console.firebase.google.com/project/_/settings/serviceaccounts/adminsdk.";
				throw new error_1.FirebaseAppError({
					code: error_1.AppErrorCode.INVALID_CREDENTIAL,
					message: errorMessage,
					cause: error
				});
			}).finally(() => {
				this.isRefreshing = false;
			});
		}
		shouldRefresh() {
			return (!this.cachedToken_ || this.cachedToken_.expirationTime - Date.now() <= TOKEN_EXPIRY_THRESHOLD_MILLIS) && !this.isRefreshing;
		}
		/**
		* Adds a listener that is called each time a token changes.
		*
		* @param listener - The listener that will be called with each new token.
		*/
		addAuthTokenListener(listener) {
			this.tokenListeners_.push(listener);
			if (this.cachedToken_) listener(this.cachedToken_.accessToken);
		}
		/**
		* Removes a token listener.
		*
		* @param listener - The listener to remove.
		*/
		removeAuthTokenListener(listener) {
			this.tokenListeners_ = this.tokenListeners_.filter((other) => other !== listener);
		}
	};
	exports.FirebaseAppInternals = FirebaseAppInternals;
	/**
	* Global context object for a collection of services using a shared authentication state.
	*
	* @internal
	*/
	var FirebaseApp = class {
		constructor(options, name, autoInit = false, appStore) {
			this.appStore = appStore;
			this.services_ = {};
			this.isDeleted_ = false;
			this.autoInit_ = false;
			this.customCredential_ = true;
			this.name_ = name;
			this.options_ = (0, deep_copy_1.deepCopy)(options);
			this.autoInit_ = autoInit;
			if (!validator.isNonNullObject(this.options_)) throw new error_1.FirebaseAppError({
				code: error_1.AppErrorCode.INVALID_APP_OPTIONS,
				message: `Invalid Firebase app options passed as the first argument to initializeApp() for the app named "${this.name_}". Options must be a non-null object.`
			});
			if (!("credential" in this.options_)) {
				this.customCredential_ = false;
				this.options_.credential = (0, credential_internal_1.getApplicationDefault)(this.options_.httpAgent);
			}
			const credential = this.options_.credential;
			if (typeof credential !== "object" || credential === null || typeof credential.getAccessToken !== "function") throw new error_1.FirebaseAppError({
				code: error_1.AppErrorCode.INVALID_APP_OPTIONS,
				message: `Invalid Firebase app options passed as the first argument to initializeApp() for the app named "${this.name_}". The "credential" property must be an object which implements the Credential interface.`
			});
			this.INTERNAL = new FirebaseAppInternals(credential);
		}
		/**
		* Returns the name of the FirebaseApp instance.
		*
		* @returns The name of the FirebaseApp instance.
		*/
		get name() {
			this.checkDestroyed_();
			return this.name_;
		}
		/**
		* Returns the options for the FirebaseApp instance.
		*
		* @returns The options for the FirebaseApp instance.
		*/
		get options() {
			this.checkDestroyed_();
			return (0, deep_copy_1.deepCopy)(this.options_);
		}
		/**
		* @internal
		*/
		getOrInitService(name, init) {
			return this.ensureService_(name, () => init(this));
		}
		/**
		* Returns `true` if this app was initialized with auto-initialization.
		*
		* @internal
		*/
		autoInit() {
			return this.autoInit_;
		}
		/**
		* Returns `true` if the `FirebaseApp` instance was initialized with a custom
		* `Credential`.
		*
		* @internal
		*/
		customCredential() {
			return this.customCredential_;
		}
		/**
		* Deletes the FirebaseApp instance.
		*
		* @returns An empty Promise fulfilled once the FirebaseApp instance is deleted.
		*/
		delete() {
			this.checkDestroyed_();
			this.appStore?.removeApp(this.name);
			return Promise.all(Object.keys(this.services_).map((serviceName) => {
				const service = this.services_[serviceName];
				if (isStateful(service)) return service.delete();
				return Promise.resolve();
			})).then(() => {
				this.services_ = {};
				this.isDeleted_ = true;
			});
		}
		ensureService_(serviceName, initializer) {
			this.checkDestroyed_();
			if (!(serviceName in this.services_)) this.services_[serviceName] = initializer();
			return this.services_[serviceName];
		}
		/**
		* Throws an Error if the FirebaseApp instance has already been deleted.
		*/
		checkDestroyed_() {
			if (this.isDeleted_) throw new error_1.FirebaseAppError({
				code: error_1.AppErrorCode.APP_DELETED,
				message: `Firebase app named "${this.name_}" has already been deleted.`
			});
		}
	};
	exports.FirebaseApp = FirebaseApp;
	function isStateful(service) {
		return typeof service.delete === "function";
	}
}));
//#endregion
//#region node_modules/firebase-admin/lib/app/lifecycle.js
/*! firebase-admin v14.2.0 */
var require_lifecycle = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2021 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.FIREBASE_CONFIG_VAR = exports.defaultAppStore = exports.AppStore = void 0;
	exports.initializeApp = initializeApp;
	exports.getApp = getApp;
	exports.getApps = getApps;
	exports.deleteApp = deleteApp;
	var fs = __require("fs");
	var validator = require_validator();
	var error_1 = require_error$3();
	var credential_internal_1 = require_credential_internal();
	var firebase_app_1 = require_firebase_app();
	var fastDeepEqual = require_fast_deep_equal();
	var DEFAULT_APP_NAME = "[DEFAULT]";
	var AppStore = class {
		constructor() {
			this.appStore = /* @__PURE__ */ new Map();
		}
		initializeApp(options, appName = DEFAULT_APP_NAME) {
			validateAppNameFormat(appName);
			let autoInit = false;
			if (typeof options === "undefined") {
				autoInit = true;
				options = loadOptionsFromEnvVar();
				options.credential = (0, credential_internal_1.getApplicationDefault)();
			}
			if (!this.appStore.has(appName)) {
				const app = new firebase_app_1.FirebaseApp(options, appName, autoInit, this);
				this.appStore.set(app.name, app);
				return app;
			}
			const currentApp = this.appStore.get(appName);
			if (currentApp.autoInit() !== autoInit) throw new error_1.FirebaseAppError({
				code: error_1.AppErrorCode.INVALID_APP_OPTIONS,
				message: `A Firebase app named "${appName}" already exists with a different configuration.`
			});
			if (autoInit) return currentApp;
			validateAppOptionsSupportDeepEquals(options, currentApp);
			const currentAppOptions = { ...currentApp.options };
			delete currentAppOptions.credential;
			if (!fastDeepEqual(options, currentAppOptions)) throw new error_1.FirebaseAppError({
				code: error_1.AppErrorCode.DUPLICATE_APP,
				message: `A Firebase app named "${appName}" already exists with a different configuration.`
			});
			return currentApp;
		}
		getApp(appName = DEFAULT_APP_NAME) {
			validateAppNameFormat(appName);
			if (!this.appStore.has(appName)) {
				let errorMessage = appName === DEFAULT_APP_NAME ? "The default Firebase app does not exist. " : `Firebase app named "${appName}" does not exist. `;
				errorMessage += "Make sure you call initializeApp() before using any of the Firebase services.";
				throw new error_1.FirebaseAppError({
					code: error_1.AppErrorCode.NO_APP,
					message: errorMessage
				});
			}
			return this.appStore.get(appName);
		}
		getApps() {
			return Array.from(this.appStore.values());
		}
		deleteApp(app) {
			if (typeof app !== "object" || app === null || !("options" in app)) throw new error_1.FirebaseAppError({
				code: error_1.AppErrorCode.INVALID_ARGUMENT,
				message: "Invalid app argument."
			});
			return getApp(app.name).delete();
		}
		clearAllApps() {
			const promises = [];
			this.getApps().forEach((app) => {
				promises.push(this.deleteApp(app));
			});
			return Promise.all(promises).then();
		}
		/**
		* Removes the specified App instance from the store. This is currently called by the
		* {@link FirebaseApp.delete} method. Can be removed once the app deletion is handled
		* entirely by the {@link deleteApp} top-level function.
		*/
		removeApp(appName) {
			this.appStore.delete(appName);
		}
	};
	exports.AppStore = AppStore;
	/**
	* Validates that the `requestedOptions` and the `existingApp` options objects
	* do not have fields that would break deep equals comparisons.
	*
	* @param requestedOptions The incoming `AppOptions` of a new `initailizeApp`
	*   request.
	* @param existingApp An existing `FirebaseApp` with internal `options` to
	*   compare against.
	*
	* @throws FirebaseAppError if the objects cannot be deeply compared.
	*
	* @internal
	*/
	function validateAppOptionsSupportDeepEquals(requestedOptions, existingApp) {
		if (typeof requestedOptions.httpAgent !== "undefined") throw new error_1.FirebaseAppError({
			code: error_1.AppErrorCode.INVALID_APP_OPTIONS,
			message: `Firebase app named "${existingApp.name}" already exists and initializeApp was invoked with an optional http.Agent. The SDK cannot confirm the equality of http.Agent objects with the existing app. Please use getApp or getApps to reuse the existing app instead.`
		});
		else if (typeof existingApp.options.httpAgent !== "undefined") throw new error_1.FirebaseAppError({
			code: error_1.AppErrorCode.INVALID_APP_OPTIONS,
			message: `An existing app named "${existingApp.name}" already exists with a different options configuration: httpAgent.`
		});
		if (typeof requestedOptions.credential !== "undefined") throw new error_1.FirebaseAppError({
			code: error_1.AppErrorCode.INVALID_APP_OPTIONS,
			message: `Firebase app named "${existingApp.name}" already exists and initializeApp was invoked with an optional Credential. The SDK cannot confirm the equality of Credential objects with the existing app. Please use getApp or getApps to reuse the existing app instead.`
		});
		if (existingApp.customCredential()) throw new error_1.FirebaseAppError({
			code: error_1.AppErrorCode.INVALID_APP_OPTIONS,
			message: `An existing app named "${existingApp.name}" already exists with a different options configuration: Credential.`
		});
	}
	/**
	* Checks to see if the provided appName is a non-empty string and throws if it
	* is not.
	*
	* @param appName A string representation of an App name.
	*
	* @throws FirebaseAppError if appName is not of type string or is empty.
	*
	* @internal
	*/
	function validateAppNameFormat(appName) {
		if (!validator.isNonEmptyString(appName)) throw new error_1.FirebaseAppError({
			code: error_1.AppErrorCode.INVALID_APP_NAME,
			message: `Invalid Firebase app name "${appName}" provided. App name must be a non-empty string.`
		});
	}
	exports.defaultAppStore = new AppStore();
	/**
	* Initializes the `App` instance.
	*
	* Creates a new instance of {@link App} if one doesn't exist, or returns an existing
	* `App` instance if one exists with the same `appName` and `options`.
	*
	* Note, due to the inablity to compare `http.Agent` objects and `Credential` objects,
	* this function cannot support idempotency if either of `options.httpAgent` or
	* `options.credential` are defined. When either is defined, subsequent invocations will
	* throw a `FirebaseAppError` instead of returning an `App` object.
	*
	* For example, to safely initialize an app that may already exist:
	*
	* ```javascript
	* let app;
	* try {
	*   app = getApp("myApp");
	* } catch (error) {
	*   app = initializeApp({ credential: myCredential }, "myApp");
	* }
	* ```
	*
	* @param options - Optional A set of {@link AppOptions} for the `App` instance.
	*   If not present, `initializeApp` will try to initialize with the options from the
	*   `FIREBASE_CONFIG` environment variable. If the environment variable contains a
	*   string that starts with `{` it will be parsed as JSON, otherwise it will be
	*   assumed to be pointing to a file.
	* @param appName - Optional name of the `App` instance.
	*
	* @returns A new App instance, or the existing App if the instance already exists with
	*   the provided configuration.
	*
	* @throws FirebaseAppError if an `App` with the same name has already been
	*   initialized with a different set of `AppOptions`.
	* @throws FirebaseAppError if an existing `App` exists and `options.httpAgent`
	*   or `options.credential` are defined. This is due to the function's inability to
	*   determine if the existing `App`'s `options` equate to the `options` parameter
	*   of this function. It's recommended to use {@link getApp} or {@link getApps} if your
	*   implementation uses either of these two fields in `AppOptions`.
	*/
	function initializeApp(options, appName = DEFAULT_APP_NAME) {
		return exports.defaultAppStore.initializeApp(options, appName);
	}
	/**
	* Returns an existing {@link App} instance for the provided name. If no name
	* is provided the default app name is used.
	*
	* @param appName - Optional name of the `App` instance.
	*
	* @returns An existing `App` instance that matches the name provided.
	*
	* @throws FirebaseAppError if no `App` exists for the given name.
	* @throws FirebaseAppError if the `appName` is malformed.
	*/
	function getApp(appName = DEFAULT_APP_NAME) {
		return exports.defaultAppStore.getApp(appName);
	}
	/**
	* A (read-only) array of all initialized apps.
	*
	* @returns An array containing all initialized apps.
	*/
	function getApps() {
		return exports.defaultAppStore.getApps();
	}
	/**
	* Renders this given `App` unusable and frees the resources of
	* all associated services (though it does *not* clean up any backend
	* resources). When running the SDK locally, this method
	* must be called to ensure graceful termination of the process.
	*
	* @example
	* ```javascript
	* deleteApp(app)
	*   .then(function() {
	*     console.log("App deleted successfully");
	*   })
	*   .catch(function(error) {
	*     console.log("Error deleting app:", error);
	*   });
	* ```
	*/
	function deleteApp(app) {
		return exports.defaultAppStore.deleteApp(app);
	}
	/**
	* Constant holding the environment variable name with the default config.
	* If the environment variable contains a string that starts with '{' it will be parsed as JSON,
	* otherwise it will be assumed to be pointing to a file.
	*/
	exports.FIREBASE_CONFIG_VAR = "FIREBASE_CONFIG";
	/**
	* Parse the file pointed to by the FIREBASE_CONFIG_VAR, if it exists.
	* Or if the FIREBASE_CONFIG_ENV contains a valid JSON object, parse it directly.
	* If the environment variable contains a string that starts with '{' it will be parsed as JSON,
	* otherwise it will be assumed to be pointing to a file.
	*/
	function loadOptionsFromEnvVar() {
		const config = process.env[exports.FIREBASE_CONFIG_VAR];
		if (!validator.isNonEmptyString(config)) return {};
		try {
			const contents = config.startsWith("{") ? config : fs.readFileSync(config, "utf8");
			return JSON.parse(contents);
		} catch (error) {
			throw new error_1.FirebaseAppError({
				code: error_1.AppErrorCode.INVALID_APP_OPTIONS,
				message: `Failed to parse app options file: ${error.message}`,
				cause: error
			});
		}
	}
}));
//#endregion
//#region node_modules/firebase-admin/lib/app/credential-factory.js
/*! firebase-admin v14.2.0 */
var require_credential_factory = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2021 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.applicationDefault = applicationDefault;
	exports.cert = cert;
	exports.refreshToken = refreshToken;
	exports.clearGlobalAppDefaultCred = clearGlobalAppDefaultCred;
	var credential_internal_1 = require_credential_internal();
	var globalAppDefaultCred;
	var globalCertCreds = {};
	var globalRefreshTokenCreds = {};
	/**
	* Returns a credential created from the
	* {@link https://developers.google.com/identity/protocols/application-default-credentials |
	* Google Application Default Credentials}
	* that grants admin access to Firebase services. This credential can be used
	* in the call to {@link firebase-admin.app#initializeApp}.
	*
	* Google Application Default Credentials are available on any Google
	* infrastructure, such as Google App Engine and Google Compute Engine.
	*
	* See
	* {@link https://firebase.google.com/docs/admin/setup#initialize_the_sdk | Initialize the SDK}
	* for more details.
	*
	* @example
	* ```javascript
	* initializeApp({
	*   credential: applicationDefault(),
	*   databaseURL: "https://<DATABASE_NAME>.firebaseio.com"
	* });
	* ```
	*
	* @param httpAgent - Optional {@link https://nodejs.org/api/http.html#http_class_http_agent | HTTP Agent}
	*   to be used when retrieving access tokens from Google token servers.
	*
	* @returns A credential authenticated via Google
	*   Application Default Credentials that can be used to initialize an app.
	*/
	function applicationDefault(httpAgent) {
		if (typeof globalAppDefaultCred === "undefined") globalAppDefaultCred = (0, credential_internal_1.getApplicationDefault)(httpAgent);
		return globalAppDefaultCred;
	}
	/**
	* Returns a credential created from the provided service account that grants
	* admin access to Firebase services. This credential can be used in the call
	* to {@link firebase-admin.app#initializeApp}.
	*
	* See
	* {@link https://firebase.google.com/docs/admin/setup#initialize_the_sdk | Initialize the SDK}
	* for more details.
	*
	* @example
	* ```javascript
	* // Providing a path to a service account key JSON file
	* const serviceAccount = require("path/to/serviceAccountKey.json");
	* initializeApp({
	*   credential: cert(serviceAccount),
	*   databaseURL: "https://<DATABASE_NAME>.firebaseio.com"
	* });
	* ```
	*
	* @example
	* ```javascript
	* // Providing a service account object inline
	* initializeApp({
	*   credential: cert({
	*     projectId: "<PROJECT_ID>",
	*     clientEmail: "foo@<PROJECT_ID>.iam.gserviceaccount.com",
	*     privateKey: "-----BEGIN PRIVATE KEY-----<KEY>-----END PRIVATE KEY-----\n"
	*   }),
	*   databaseURL: "https://<DATABASE_NAME>.firebaseio.com"
	* });
	* ```
	*
	* @param serviceAccountPathOrObject - The path to a service
	*   account key JSON file or an object representing a service account key.
	* @param httpAgent - Optional {@link https://nodejs.org/api/http.html#http_class_http_agent | HTTP Agent}
	*   to be used when retrieving access tokens from Google token servers.
	*
	* @returns A credential authenticated via the
	*   provided service account that can be used to initialize an app.
	*/
	function cert(serviceAccountPathOrObject, httpAgent) {
		const stringifiedServiceAccount = JSON.stringify(serviceAccountPathOrObject);
		if (!(stringifiedServiceAccount in globalCertCreds)) globalCertCreds[stringifiedServiceAccount] = new credential_internal_1.ServiceAccountCredential(serviceAccountPathOrObject, httpAgent);
		return globalCertCreds[stringifiedServiceAccount];
	}
	/**
	* Returns a credential created from the provided refresh token that grants
	* admin access to Firebase services. This credential can be used in the call
	* to {@link firebase-admin.app#initializeApp}.
	*
	* See
	* {@link https://firebase.google.com/docs/admin/setup#initialize_the_sdk | Initialize the SDK}
	* for more details.
	*
	* @example
	* ```javascript
	* // Providing a path to a refresh token JSON file
	* const refreshToken = require("path/to/refreshToken.json");
	* initializeApp({
	*   credential: refreshToken(refreshToken),
	*   databaseURL: "https://<DATABASE_NAME>.firebaseio.com"
	* });
	* ```
	*
	* @param refreshTokenPathOrObject - The path to a Google
	*   OAuth2 refresh token JSON file or an object representing a Google OAuth2
	*   refresh token.
	* @param httpAgent - Optional {@link https://nodejs.org/api/http.html#http_class_http_agent | HTTP Agent}
	*   to be used when retrieving access tokens from Google token servers.
	*
	* @returns A credential authenticated via the
	*   provided service account that can be used to initialize an app.
	*/
	function refreshToken(refreshTokenPathOrObject, httpAgent) {
		const stringifiedRefreshToken = JSON.stringify(refreshTokenPathOrObject);
		if (!(stringifiedRefreshToken in globalRefreshTokenCreds)) globalRefreshTokenCreds[stringifiedRefreshToken] = new credential_internal_1.RefreshTokenCredential(refreshTokenPathOrObject, httpAgent);
		return globalRefreshTokenCreds[stringifiedRefreshToken];
	}
	/**
	* Clears the global ADC cache. Exported for testing.
	*/
	function clearGlobalAppDefaultCred() {
		globalAppDefaultCred = void 0;
	}
}));
//#endregion
//#region node_modules/firebase-admin/lib/app/index.js
/*! firebase-admin v14.2.0 */
var require_app = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2021 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.SDK_VERSION = exports.AppErrorCode = exports.FirebaseAppError = exports.FirebaseError = exports.refreshToken = exports.cert = exports.applicationDefault = exports.deleteApp = exports.getApps = exports.getApp = exports.initializeApp = void 0;
	var utils_1 = require_utils$2();
	var lifecycle_1 = require_lifecycle();
	Object.defineProperty(exports, "initializeApp", {
		enumerable: true,
		get: function() {
			return lifecycle_1.initializeApp;
		}
	});
	Object.defineProperty(exports, "getApp", {
		enumerable: true,
		get: function() {
			return lifecycle_1.getApp;
		}
	});
	Object.defineProperty(exports, "getApps", {
		enumerable: true,
		get: function() {
			return lifecycle_1.getApps;
		}
	});
	Object.defineProperty(exports, "deleteApp", {
		enumerable: true,
		get: function() {
			return lifecycle_1.deleteApp;
		}
	});
	var credential_factory_1 = require_credential_factory();
	Object.defineProperty(exports, "applicationDefault", {
		enumerable: true,
		get: function() {
			return credential_factory_1.applicationDefault;
		}
	});
	Object.defineProperty(exports, "cert", {
		enumerable: true,
		get: function() {
			return credential_factory_1.cert;
		}
	});
	Object.defineProperty(exports, "refreshToken", {
		enumerable: true,
		get: function() {
			return credential_factory_1.refreshToken;
		}
	});
	var error_1 = require_error$4();
	Object.defineProperty(exports, "FirebaseError", {
		enumerable: true,
		get: function() {
			return error_1.FirebaseError;
		}
	});
	var error_2 = require_error$3();
	Object.defineProperty(exports, "FirebaseAppError", {
		enumerable: true,
		get: function() {
			return error_2.FirebaseAppError;
		}
	});
	Object.defineProperty(exports, "AppErrorCode", {
		enumerable: true,
		get: function() {
			return error_2.AppErrorCode;
		}
	});
	exports.SDK_VERSION = (0, utils_1.getSdkVersion)();
}));
//#endregion
//#region node_modules/firebase-admin/lib/esm/app/index.js
var import_app = /* @__PURE__ */ __toESM(require_app());
import_app.AppErrorCode;
import_app.FirebaseAppError;
import_app.FirebaseError;
import_app.default.SDK_VERSION;
import_app.applicationDefault;
var cert = import_app.cert;
import_app.deleteApp;
import_app.getApp;
var getApps = import_app.getApps;
var initializeApp = import_app.initializeApp;
import_app.refreshToken;
//#endregion
//#region node_modules/firebase-admin/lib/firestore/error.js
/*! firebase-admin v14.2.0 */
var require_error$2 = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* Copyright 2026 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.FirebaseFirestoreError = exports.FirestoreErrorCode = void 0;
	var error_1 = require_error$4();
	/**
	* The constant mapping for valid Firestore client error codes.
	*/
	exports.FirestoreErrorCode = {
		FAILED_PRECONDITION: "failed-precondition",
		INVALID_ARGUMENT: "invalid-argument",
		INVALID_CREDENTIAL: "invalid-credential",
		MISSING_DEPENDENCIES: "missing-dependencies"
	};
	/**
	* Firebase Firestore error code structure. This extends `FirebaseError`.
	*/
	var FirebaseFirestoreError = class extends error_1.FirebaseError {
		/**
		* @param info - The error code info.
		* @param message - The error message. This will override the default
		*     message if provided.
		*/
		constructor(info, message) {
			super({
				code: `firestore/${info.code}`,
				message: message || info.message,
				httpResponse: info.httpResponse,
				cause: info.cause
			});
			/** @internal */
			this.codePrefix = "firestore";
		}
	};
	exports.FirebaseFirestoreError = FirebaseFirestoreError;
}));
//#endregion
//#region node_modules/firebase-admin/lib/firestore/firestore-internal.js
/*! firebase-admin v14.2.0 */
var require_firestore_internal = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2017 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.FirestoreService = exports.DEFAULT_DATABASE_ID = void 0;
	exports.getFirestoreOptions = getFirestoreOptions;
	var error_1 = require_error$2();
	var credential_internal_1 = require_credential_internal();
	var validator = require_validator();
	var utils = require_utils$2();
	exports.DEFAULT_DATABASE_ID = "(default)";
	var FirestoreService = class {
		constructor(app) {
			this.databases = /* @__PURE__ */ new Map();
			this.firestoreSettings = /* @__PURE__ */ new Map();
			this.appInternal = app;
		}
		initializeDatabase(databaseId, settings) {
			const existingInstance = this.databases.get(databaseId);
			if (existingInstance) {
				const initialSettings = this.firestoreSettings.get(databaseId) ?? {};
				if (this.checkIfSameSettings(settings, initialSettings)) return existingInstance;
				throw new error_1.FirebaseFirestoreError({
					code: "failed-precondition",
					message: "initializeFirestore() has already been called with different options. To avoid this error, call initializeFirestore() with the same options as when it was originally called, or call getFirestore() to return the already initialized instance."
				});
			}
			const newInstance = initFirestore(this.app, databaseId, settings);
			this.databases.set(databaseId, newInstance);
			this.firestoreSettings.set(databaseId, settings);
			return newInstance;
		}
		getDatabase(databaseId) {
			let database = this.databases.get(databaseId);
			if (database === void 0) {
				database = initFirestore(this.app, databaseId, {});
				this.databases.set(databaseId, database);
				this.firestoreSettings.set(databaseId, {});
			}
			return database;
		}
		checkIfSameSettings(settingsA, settingsB) {
			const a = settingsA ?? {};
			const b = settingsB ?? {};
			return a.preferRest === b.preferRest;
		}
		/**
		* Returns the app associated with this Storage instance.
		*
		* @returns The app associated with this Storage instance.
		*/
		get app() {
			return this.appInternal;
		}
	};
	exports.FirestoreService = FirestoreService;
	function getFirestoreOptions(app, firestoreSettings) {
		if (!validator.isNonNullObject(app) || !("options" in app)) throw new error_1.FirebaseFirestoreError({
			code: "invalid-argument",
			message: "First argument passed to admin.firestore() must be a valid Firebase app instance."
		});
		const projectId = utils.getExplicitProjectId(app);
		const credential = app.options.credential;
		const sdkVersion = utils.getSdkVersion();
		const preferRest = firestoreSettings?.preferRest;
		if (credential instanceof credential_internal_1.ServiceAccountCredential) return {
			credentials: {
				private_key: credential.privateKey,
				client_email: credential.clientEmail
			},
			projectId,
			firebaseVersion: sdkVersion,
			firebaseAdminVersion: sdkVersion,
			preferRest
		};
		else if ((0, credential_internal_1.isApplicationDefault)(app.options.credential)) return validator.isNonEmptyString(projectId) ? {
			projectId,
			firebaseVersion: sdkVersion,
			firebaseAdminVersion: sdkVersion,
			preferRest
		} : {
			firebaseVersion: sdkVersion,
			firebaseAdminVersion: sdkVersion,
			preferRest
		};
		throw new error_1.FirebaseFirestoreError({
			code: "invalid-credential",
			message: "Failed to initialize Google Cloud Firestore client with the available credentials. Must initialize the SDK with a certificate credential or application default credentials to use Cloud Firestore API."
		});
	}
	function initFirestore(app, databaseId, firestoreSettings) {
		const options = getFirestoreOptions(app, firestoreSettings);
		options.databaseId = databaseId;
		let firestoreDatabase;
		try {
			firestoreDatabase = require_src$1().Firestore;
		} catch (err) {
			throw new error_1.FirebaseFirestoreError({
				code: "missing-dependencies",
				message: "Failed to import the Cloud Firestore client library for Node.js. Make sure to install the \"@google-cloud/firestore\" npm package.",
				cause: err
			});
		}
		return new firestoreDatabase(options);
	}
}));
/*! firebase-admin v14.2.0 */
/*!
* Copyright 2020 Google LLC
*
* Licensed under the Apache License, Version 2.0 (the "License");
* you may not use this file except in compliance with the License.
* You may obtain a copy of the License at
*
*   http://www.apache.org/licenses/LICENSE-2.0
*
* Unless required by applicable law or agreed to in writing, software
* distributed under the License is distributed on an "AS IS" BASIS,
* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
* See the License for the specific language governing permissions and
* limitations under the License.
*/
//#endregion
//#region node_modules/firebase-admin/lib/esm/firestore/index.js
var import_firestore = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.FirebaseFirestoreError = exports.FirestoreErrorCode = exports.setLogFunction = exports.v1 = exports.WriteResult = exports.WriteBatch = exports.Transaction = exports.Timestamp = exports.QuerySnapshot = exports.QueryPartition = exports.QueryDocumentSnapshot = exports.Query = exports.GrpcStatus = exports.GeoPoint = exports.Firestore = exports.Filter = exports.FieldValue = exports.FieldPath = exports.DocumentSnapshot = exports.DocumentReference = exports.CollectionReference = exports.CollectionGroup = exports.BundleBuilder = exports.BulkWriter = exports.AggregateQuerySnapshot = exports.AggregateQuery = exports.AggregateField = void 0;
	exports.getFirestore = getFirestore;
	exports.initializeFirestore = initializeFirestore;
	var app_1 = require_app();
	var firestore_internal_1 = require_firestore_internal();
	var firestore_1 = require_src$1();
	Object.defineProperty(exports, "AggregateField", {
		enumerable: true,
		get: function() {
			return firestore_1.AggregateField;
		}
	});
	Object.defineProperty(exports, "AggregateQuery", {
		enumerable: true,
		get: function() {
			return firestore_1.AggregateQuery;
		}
	});
	Object.defineProperty(exports, "AggregateQuerySnapshot", {
		enumerable: true,
		get: function() {
			return firestore_1.AggregateQuerySnapshot;
		}
	});
	Object.defineProperty(exports, "BulkWriter", {
		enumerable: true,
		get: function() {
			return firestore_1.BulkWriter;
		}
	});
	Object.defineProperty(exports, "BundleBuilder", {
		enumerable: true,
		get: function() {
			return firestore_1.BundleBuilder;
		}
	});
	Object.defineProperty(exports, "CollectionGroup", {
		enumerable: true,
		get: function() {
			return firestore_1.CollectionGroup;
		}
	});
	Object.defineProperty(exports, "CollectionReference", {
		enumerable: true,
		get: function() {
			return firestore_1.CollectionReference;
		}
	});
	Object.defineProperty(exports, "DocumentReference", {
		enumerable: true,
		get: function() {
			return firestore_1.DocumentReference;
		}
	});
	Object.defineProperty(exports, "DocumentSnapshot", {
		enumerable: true,
		get: function() {
			return firestore_1.DocumentSnapshot;
		}
	});
	Object.defineProperty(exports, "FieldPath", {
		enumerable: true,
		get: function() {
			return firestore_1.FieldPath;
		}
	});
	Object.defineProperty(exports, "FieldValue", {
		enumerable: true,
		get: function() {
			return firestore_1.FieldValue;
		}
	});
	Object.defineProperty(exports, "Filter", {
		enumerable: true,
		get: function() {
			return firestore_1.Filter;
		}
	});
	Object.defineProperty(exports, "Firestore", {
		enumerable: true,
		get: function() {
			return firestore_1.Firestore;
		}
	});
	Object.defineProperty(exports, "GeoPoint", {
		enumerable: true,
		get: function() {
			return firestore_1.GeoPoint;
		}
	});
	Object.defineProperty(exports, "GrpcStatus", {
		enumerable: true,
		get: function() {
			return firestore_1.GrpcStatus;
		}
	});
	Object.defineProperty(exports, "Query", {
		enumerable: true,
		get: function() {
			return firestore_1.Query;
		}
	});
	Object.defineProperty(exports, "QueryDocumentSnapshot", {
		enumerable: true,
		get: function() {
			return firestore_1.QueryDocumentSnapshot;
		}
	});
	Object.defineProperty(exports, "QueryPartition", {
		enumerable: true,
		get: function() {
			return firestore_1.QueryPartition;
		}
	});
	Object.defineProperty(exports, "QuerySnapshot", {
		enumerable: true,
		get: function() {
			return firestore_1.QuerySnapshot;
		}
	});
	Object.defineProperty(exports, "Timestamp", {
		enumerable: true,
		get: function() {
			return firestore_1.Timestamp;
		}
	});
	Object.defineProperty(exports, "Transaction", {
		enumerable: true,
		get: function() {
			return firestore_1.Transaction;
		}
	});
	Object.defineProperty(exports, "WriteBatch", {
		enumerable: true,
		get: function() {
			return firestore_1.WriteBatch;
		}
	});
	Object.defineProperty(exports, "WriteResult", {
		enumerable: true,
		get: function() {
			return firestore_1.WriteResult;
		}
	});
	Object.defineProperty(exports, "v1", {
		enumerable: true,
		get: function() {
			return firestore_1.v1;
		}
	});
	Object.defineProperty(exports, "setLogFunction", {
		enumerable: true,
		get: function() {
			return firestore_1.setLogFunction;
		}
	});
	function getFirestore(appOrDatabaseId, optionalDatabaseId) {
		const app = typeof appOrDatabaseId === "object" ? appOrDatabaseId : (0, app_1.getApp)();
		const databaseId = (typeof appOrDatabaseId === "string" ? appOrDatabaseId : optionalDatabaseId) || firestore_internal_1.DEFAULT_DATABASE_ID;
		return app.getOrInitService("firestore", (app) => new firestore_internal_1.FirestoreService(app)).getDatabase(databaseId);
	}
	function initializeFirestore(app, settings, databaseId) {
		settings ??= {};
		databaseId ??= firestore_internal_1.DEFAULT_DATABASE_ID;
		return app.getOrInitService("firestore", (app) => new firestore_internal_1.FirestoreService(app)).initializeDatabase(databaseId, settings);
	}
	var error_1 = require_error$2();
	Object.defineProperty(exports, "FirestoreErrorCode", {
		enumerable: true,
		get: function() {
			return error_1.FirestoreErrorCode;
		}
	});
	Object.defineProperty(exports, "FirebaseFirestoreError", {
		enumerable: true,
		get: function() {
			return error_1.FirebaseFirestoreError;
		}
	});
})))());
import_firestore.AggregateField;
import_firestore.AggregateQuery;
import_firestore.AggregateQuerySnapshot;
import_firestore.BulkWriter;
import_firestore.BundleBuilder;
import_firestore.CollectionGroup;
import_firestore.CollectionReference;
import_firestore.DocumentReference;
import_firestore.DocumentSnapshot;
import_firestore.FieldPath;
import_firestore.FieldValue;
import_firestore.Filter;
import_firestore.FirebaseFirestoreError;
import_firestore.Firestore;
import_firestore.FirestoreErrorCode;
import_firestore.GeoPoint;
import_firestore.GrpcStatus;
import_firestore.Query;
import_firestore.QueryDocumentSnapshot;
import_firestore.QueryPartition;
import_firestore.QuerySnapshot;
import_firestore.Timestamp;
import_firestore.Transaction;
import_firestore.WriteBatch;
import_firestore.WriteResult;
var getFirestore = import_firestore.getFirestore;
import_firestore.initializeFirestore;
import_firestore.setLogFunction;
import_firestore.v1;
//#endregion
//#region node_modules/firebase-admin/lib/auth/error.js
/*! firebase-admin v14.2.0 */
var require_error$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* Copyright 2026 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.FirebaseAuthError = exports.authClientErrorCode = exports.AuthErrorCode = void 0;
	var error_1 = require_error$4();
	var deep_copy_1 = require_deep_copy();
	/**
	* The constant mapping for valid Auth client error codes.
	*/
	exports.AuthErrorCode = {
		AUTH_BLOCKING_TOKEN_EXPIRED: "auth-blocking-token-expired",
		BILLING_NOT_ENABLED: "billing-not-enabled",
		CLAIMS_TOO_LARGE: "claims-too-large",
		CONFIGURATION_EXISTS: "configuration-exists",
		CONFIGURATION_NOT_FOUND: "configuration-not-found",
		ID_TOKEN_EXPIRED: "id-token-expired",
		INVALID_ARGUMENT: "argument-error",
		INVALID_CONFIG: "invalid-config",
		EMAIL_ALREADY_EXISTS: "email-already-exists",
		EMAIL_NOT_FOUND: "email-not-found",
		FORBIDDEN_CLAIM: "reserved-claim",
		INVALID_ID_TOKEN: "invalid-id-token",
		ID_TOKEN_REVOKED: "id-token-revoked",
		INTERNAL_ERROR: "internal-error",
		INVALID_CLAIMS: "invalid-claims",
		INVALID_CONTINUE_URI: "invalid-continue-uri",
		INVALID_CREATION_TIME: "invalid-creation-time",
		INVALID_CREDENTIAL: "invalid-credential",
		INVALID_DISABLED_FIELD: "invalid-disabled-field",
		INVALID_DISPLAY_NAME: "invalid-display-name",
		INVALID_DYNAMIC_LINK_DOMAIN: "invalid-dynamic-link-domain",
		INVALID_HOSTING_LINK_DOMAIN: "invalid-hosting-link-domain",
		INVALID_EMAIL_VERIFIED: "invalid-email-verified",
		INVALID_EMAIL: "invalid-email",
		INVALID_NEW_EMAIL: "invalid-new-email",
		INVALID_ENROLLED_FACTORS: "invalid-enrolled-factors",
		INVALID_ENROLLMENT_TIME: "invalid-enrollment-time",
		INVALID_HASH_ALGORITHM: "invalid-hash-algorithm",
		INVALID_HASH_BLOCK_SIZE: "invalid-hash-block-size",
		INVALID_HASH_DERIVED_KEY_LENGTH: "invalid-hash-derived-key-length",
		INVALID_HASH_KEY: "invalid-hash-key",
		INVALID_HASH_MEMORY_COST: "invalid-hash-memory-cost",
		INVALID_HASH_PARALLELIZATION: "invalid-hash-parallelization",
		INVALID_HASH_ROUNDS: "invalid-hash-rounds",
		INVALID_HASH_SALT_SEPARATOR: "invalid-hash-salt-separator",
		INVALID_LAST_SIGN_IN_TIME: "invalid-last-sign-in-time",
		INVALID_NAME: "invalid-name",
		INVALID_OAUTH_CLIENT_ID: "invalid-oauth-client-id",
		INVALID_PAGE_TOKEN: "invalid-page-token",
		INVALID_PASSWORD: "invalid-password",
		INVALID_PASSWORD_HASH: "invalid-password-hash",
		INVALID_PASSWORD_SALT: "invalid-password-salt",
		INVALID_PHONE_NUMBER: "invalid-phone-number",
		INVALID_PHOTO_URL: "invalid-photo-url",
		INVALID_PROJECT_ID: "invalid-project-id",
		INVALID_PROVIDER_DATA: "invalid-provider-data",
		INVALID_PROVIDER_ID: "invalid-provider-id",
		INVALID_PROVIDER_UID: "invalid-provider-uid",
		INVALID_OAUTH_RESPONSETYPE: "invalid-oauth-responsetype",
		INVALID_SESSION_COOKIE_DURATION: "invalid-session-cookie-duration",
		INVALID_TENANT_ID: "invalid-tenant-id",
		INVALID_TENANT_TYPE: "invalid-tenant-type",
		INVALID_TESTING_PHONE_NUMBER: "invalid-testing-phone-number",
		INVALID_UID: "invalid-uid",
		INVALID_USER_IMPORT: "invalid-user-import",
		INVALID_TOKENS_VALID_AFTER_TIME: "invalid-tokens-valid-after-time",
		MISMATCHING_TENANT_ID: "mismatching-tenant-id",
		MISSING_ANDROID_PACKAGE_NAME: "missing-android-package-name",
		MISSING_CONFIG: "missing-config",
		MISSING_CONTINUE_URI: "missing-continue-uri",
		MISSING_DISPLAY_NAME: "missing-display-name",
		MISSING_EMAIL: "missing-email",
		MISSING_IOS_BUNDLE_ID: "missing-ios-bundle-id",
		MISSING_ISSUER: "missing-issuer",
		MISSING_HASH_ALGORITHM: "missing-hash-algorithm",
		MISSING_OAUTH_CLIENT_ID: "missing-oauth-client-id",
		MISSING_OAUTH_CLIENT_SECRET: "missing-oauth-client-secret",
		MISSING_PROVIDER_ID: "missing-provider-id",
		MISSING_SAML_RELYING_PARTY_CONFIG: "missing-saml-relying-party-config",
		MAXIMUM_TEST_PHONE_NUMBER_EXCEEDED: "test-phone-number-limit-exceeded",
		MAXIMUM_USER_COUNT_EXCEEDED: "maximum-user-count-exceeded",
		MISSING_UID: "missing-uid",
		OPERATION_NOT_ALLOWED: "operation-not-allowed",
		PHONE_NUMBER_ALREADY_EXISTS: "phone-number-already-exists",
		PROJECT_NOT_FOUND: "project-not-found",
		INSUFFICIENT_PERMISSION: "insufficient-permission",
		QUOTA_EXCEEDED: "quota-exceeded",
		SECOND_FACTOR_LIMIT_EXCEEDED: "second-factor-limit-exceeded",
		SECOND_FACTOR_UID_ALREADY_EXISTS: "second-factor-uid-already-exists",
		SESSION_COOKIE_EXPIRED: "session-cookie-expired",
		SESSION_COOKIE_REVOKED: "session-cookie-revoked",
		TENANT_NOT_FOUND: "tenant-not-found",
		UID_ALREADY_EXISTS: "uid-already-exists",
		UNAUTHORIZED_DOMAIN: "unauthorized-continue-uri",
		UNSUPPORTED_FIRST_FACTOR: "unsupported-first-factor",
		UNSUPPORTED_SECOND_FACTOR: "unsupported-second-factor",
		UNSUPPORTED_TENANT_OPERATION: "unsupported-tenant-operation",
		UNVERIFIED_EMAIL: "unverified-email",
		USER_NOT_FOUND: "user-not-found",
		NOT_FOUND: "not-found",
		USER_DISABLED: "user-disabled",
		USER_NOT_DISABLED: "user-not-disabled",
		INVALID_RECAPTCHA_ACTION: "invalid-recaptcha-action",
		INVALID_RECAPTCHA_ENFORCEMENT_STATE: "invalid-recaptcha-enforcement-state",
		RECAPTCHA_NOT_ENABLED: "recaptcha-not-enabled"
	};
	/**
	* Internal Auth client error code mapping used to construct ErrorInfo.
	*/
	exports.authClientErrorCode = {
		AUTH_BLOCKING_TOKEN_EXPIRED: {
			code: exports.AuthErrorCode.AUTH_BLOCKING_TOKEN_EXPIRED,
			message: "The provided Firebase Auth Blocking token is expired."
		},
		BILLING_NOT_ENABLED: {
			code: exports.AuthErrorCode.BILLING_NOT_ENABLED,
			message: "Feature requires billing to be enabled."
		},
		CLAIMS_TOO_LARGE: {
			code: exports.AuthErrorCode.CLAIMS_TOO_LARGE,
			message: "Developer claims maximum payload size exceeded."
		},
		CONFIGURATION_EXISTS: {
			code: exports.AuthErrorCode.CONFIGURATION_EXISTS,
			message: "A configuration already exists with the provided identifier."
		},
		CONFIGURATION_NOT_FOUND: {
			code: exports.AuthErrorCode.CONFIGURATION_NOT_FOUND,
			message: "There is no configuration corresponding to the provided identifier."
		},
		ID_TOKEN_EXPIRED: {
			code: exports.AuthErrorCode.ID_TOKEN_EXPIRED,
			message: "The provided Firebase ID token is expired."
		},
		INVALID_ARGUMENT: {
			code: exports.AuthErrorCode.INVALID_ARGUMENT,
			message: "Invalid argument provided."
		},
		INVALID_CONFIG: {
			code: exports.AuthErrorCode.INVALID_CONFIG,
			message: "The provided configuration is invalid."
		},
		EMAIL_ALREADY_EXISTS: {
			code: exports.AuthErrorCode.EMAIL_ALREADY_EXISTS,
			message: "The email address is already in use by another account."
		},
		EMAIL_NOT_FOUND: {
			code: exports.AuthErrorCode.EMAIL_NOT_FOUND,
			message: "There is no user record corresponding to the provided email."
		},
		FORBIDDEN_CLAIM: {
			code: exports.AuthErrorCode.FORBIDDEN_CLAIM,
			message: "The specified developer claim is reserved and cannot be specified."
		},
		INVALID_ID_TOKEN: {
			code: exports.AuthErrorCode.INVALID_ID_TOKEN,
			message: "The provided ID token is not a valid Firebase ID token."
		},
		ID_TOKEN_REVOKED: {
			code: exports.AuthErrorCode.ID_TOKEN_REVOKED,
			message: "The Firebase ID token has been revoked."
		},
		INTERNAL_ERROR: {
			code: exports.AuthErrorCode.INTERNAL_ERROR,
			message: "An internal error has occurred."
		},
		INVALID_CLAIMS: {
			code: exports.AuthErrorCode.INVALID_CLAIMS,
			message: "The provided custom claim attributes are invalid."
		},
		INVALID_CONTINUE_URI: {
			code: exports.AuthErrorCode.INVALID_CONTINUE_URI,
			message: "The continue URL must be a valid URL string."
		},
		INVALID_CREATION_TIME: {
			code: exports.AuthErrorCode.INVALID_CREATION_TIME,
			message: "The creation time must be a valid UTC date string."
		},
		INVALID_CREDENTIAL: {
			code: exports.AuthErrorCode.INVALID_CREDENTIAL,
			message: "Invalid credential object provided."
		},
		INVALID_DISABLED_FIELD: {
			code: exports.AuthErrorCode.INVALID_DISABLED_FIELD,
			message: "The disabled field must be a boolean."
		},
		INVALID_DISPLAY_NAME: {
			code: exports.AuthErrorCode.INVALID_DISPLAY_NAME,
			message: "The displayName field must be a valid string."
		},
		INVALID_DYNAMIC_LINK_DOMAIN: {
			code: exports.AuthErrorCode.INVALID_DYNAMIC_LINK_DOMAIN,
			message: "The provided dynamic link domain is not configured or authorized for the current project."
		},
		INVALID_HOSTING_LINK_DOMAIN: {
			code: exports.AuthErrorCode.INVALID_HOSTING_LINK_DOMAIN,
			message: "The provided hosting link domain is not configured in Firebase Hosting or is not owned by the current project."
		},
		INVALID_EMAIL_VERIFIED: {
			code: exports.AuthErrorCode.INVALID_EMAIL_VERIFIED,
			message: "The emailVerified field must be a boolean."
		},
		INVALID_EMAIL: {
			code: exports.AuthErrorCode.INVALID_EMAIL,
			message: "The email address is improperly formatted."
		},
		INVALID_NEW_EMAIL: {
			code: exports.AuthErrorCode.INVALID_NEW_EMAIL,
			message: "The new email address is improperly formatted."
		},
		INVALID_ENROLLED_FACTORS: {
			code: exports.AuthErrorCode.INVALID_ENROLLED_FACTORS,
			message: "The enrolled factors must be a valid array of MultiFactorInfo objects."
		},
		INVALID_ENROLLMENT_TIME: {
			code: exports.AuthErrorCode.INVALID_ENROLLMENT_TIME,
			message: "The second factor enrollment time must be a valid UTC date string."
		},
		INVALID_HASH_ALGORITHM: {
			code: exports.AuthErrorCode.INVALID_HASH_ALGORITHM,
			message: "The hash algorithm must match one of the strings in the list of supported algorithms."
		},
		INVALID_HASH_BLOCK_SIZE: {
			code: exports.AuthErrorCode.INVALID_HASH_BLOCK_SIZE,
			message: "The hash block size must be a valid number."
		},
		INVALID_HASH_DERIVED_KEY_LENGTH: {
			code: exports.AuthErrorCode.INVALID_HASH_DERIVED_KEY_LENGTH,
			message: "The hash derived key length must be a valid number."
		},
		INVALID_HASH_KEY: {
			code: exports.AuthErrorCode.INVALID_HASH_KEY,
			message: "The hash key must a valid byte buffer."
		},
		INVALID_HASH_MEMORY_COST: {
			code: exports.AuthErrorCode.INVALID_HASH_MEMORY_COST,
			message: "The hash memory cost must be a valid number."
		},
		INVALID_HASH_PARALLELIZATION: {
			code: exports.AuthErrorCode.INVALID_HASH_PARALLELIZATION,
			message: "The hash parallelization must be a valid number."
		},
		INVALID_HASH_ROUNDS: {
			code: exports.AuthErrorCode.INVALID_HASH_ROUNDS,
			message: "The hash rounds must be a valid number."
		},
		INVALID_HASH_SALT_SEPARATOR: {
			code: exports.AuthErrorCode.INVALID_HASH_SALT_SEPARATOR,
			message: "The hashing algorithm salt separator field must be a valid byte buffer."
		},
		INVALID_LAST_SIGN_IN_TIME: {
			code: exports.AuthErrorCode.INVALID_LAST_SIGN_IN_TIME,
			message: "The last sign-in time must be a valid UTC date string."
		},
		INVALID_NAME: {
			code: exports.AuthErrorCode.INVALID_NAME,
			message: "The resource name provided is invalid."
		},
		INVALID_OAUTH_CLIENT_ID: {
			code: exports.AuthErrorCode.INVALID_OAUTH_CLIENT_ID,
			message: "The provided OAuth client ID is invalid."
		},
		INVALID_PAGE_TOKEN: {
			code: exports.AuthErrorCode.INVALID_PAGE_TOKEN,
			message: "The page token must be a valid non-empty string."
		},
		INVALID_PASSWORD: {
			code: exports.AuthErrorCode.INVALID_PASSWORD,
			message: "The password must be a string with at least 6 characters."
		},
		INVALID_PASSWORD_HASH: {
			code: exports.AuthErrorCode.INVALID_PASSWORD_HASH,
			message: "The password hash must be a valid byte buffer."
		},
		INVALID_PASSWORD_SALT: {
			code: exports.AuthErrorCode.INVALID_PASSWORD_SALT,
			message: "The password salt must be a valid byte buffer."
		},
		INVALID_PHONE_NUMBER: {
			code: exports.AuthErrorCode.INVALID_PHONE_NUMBER,
			message: "The phone number must be a non-empty E.164 standard compliant identifier string."
		},
		INVALID_PHOTO_URL: {
			code: exports.AuthErrorCode.INVALID_PHOTO_URL,
			message: "The photoURL field must be a valid URL."
		},
		INVALID_PROJECT_ID: {
			code: exports.AuthErrorCode.INVALID_PROJECT_ID,
			message: "Invalid parent project. Either parent project doesn't exist or didn't enable multi-tenancy."
		},
		INVALID_PROVIDER_DATA: {
			code: exports.AuthErrorCode.INVALID_PROVIDER_DATA,
			message: "The providerData must be a valid array of UserInfo objects."
		},
		INVALID_PROVIDER_ID: {
			code: exports.AuthErrorCode.INVALID_PROVIDER_ID,
			message: "The providerId must be a valid supported provider identifier string."
		},
		INVALID_PROVIDER_UID: {
			code: exports.AuthErrorCode.INVALID_PROVIDER_UID,
			message: "The providerUid must be a valid provider uid string."
		},
		INVALID_OAUTH_RESPONSETYPE: {
			code: exports.AuthErrorCode.INVALID_OAUTH_RESPONSETYPE,
			message: "Only exactly one OAuth responseType should be set to true."
		},
		INVALID_SESSION_COOKIE_DURATION: {
			code: exports.AuthErrorCode.INVALID_SESSION_COOKIE_DURATION,
			message: "The session cookie duration must be a valid number in milliseconds between 5 minutes and 2 weeks."
		},
		INVALID_TENANT_ID: {
			code: exports.AuthErrorCode.INVALID_TENANT_ID,
			message: "The tenant ID must be a valid non-empty string."
		},
		INVALID_TENANT_TYPE: {
			code: exports.AuthErrorCode.INVALID_TENANT_TYPE,
			message: "Tenant type must be either \"full_service\" or \"lightweight\"."
		},
		INVALID_TESTING_PHONE_NUMBER: {
			code: exports.AuthErrorCode.INVALID_TESTING_PHONE_NUMBER,
			message: "Invalid testing phone number or invalid test code provided."
		},
		INVALID_UID: {
			code: exports.AuthErrorCode.INVALID_UID,
			message: "The uid must be a non-empty string with at most 128 characters."
		},
		INVALID_USER_IMPORT: {
			code: exports.AuthErrorCode.INVALID_USER_IMPORT,
			message: "The user record to import is invalid."
		},
		INVALID_TOKENS_VALID_AFTER_TIME: {
			code: exports.AuthErrorCode.INVALID_TOKENS_VALID_AFTER_TIME,
			message: "The tokensValidAfterTime must be a valid UTC number in seconds."
		},
		MISMATCHING_TENANT_ID: {
			code: exports.AuthErrorCode.MISMATCHING_TENANT_ID,
			message: "User tenant ID does not match with the current TenantAwareAuth tenant ID."
		},
		MISSING_ANDROID_PACKAGE_NAME: {
			code: exports.AuthErrorCode.MISSING_ANDROID_PACKAGE_NAME,
			message: "An Android Package Name must be provided if the Android App is required to be installed."
		},
		MISSING_CONFIG: {
			code: exports.AuthErrorCode.MISSING_CONFIG,
			message: "The provided configuration is missing required attributes."
		},
		MISSING_CONTINUE_URI: {
			code: exports.AuthErrorCode.MISSING_CONTINUE_URI,
			message: "A valid continue URL must be provided in the request."
		},
		MISSING_DISPLAY_NAME: {
			code: exports.AuthErrorCode.MISSING_DISPLAY_NAME,
			message: "The resource being created or edited is missing a valid display name."
		},
		MISSING_EMAIL: {
			code: exports.AuthErrorCode.MISSING_EMAIL,
			message: "The email is required for the specified action. For example, a multi-factor user requires a verified email."
		},
		MISSING_IOS_BUNDLE_ID: {
			code: exports.AuthErrorCode.MISSING_IOS_BUNDLE_ID,
			message: "The request is missing an iOS Bundle ID."
		},
		MISSING_ISSUER: {
			code: exports.AuthErrorCode.MISSING_ISSUER,
			message: "The OAuth/OIDC configuration issuer must not be empty."
		},
		MISSING_HASH_ALGORITHM: {
			code: exports.AuthErrorCode.MISSING_HASH_ALGORITHM,
			message: "Importing users with password hashes requires that the hashing algorithm and its parameters be provided."
		},
		MISSING_OAUTH_CLIENT_ID: {
			code: exports.AuthErrorCode.MISSING_OAUTH_CLIENT_ID,
			message: "The OAuth/OIDC configuration client ID must not be empty."
		},
		MISSING_OAUTH_CLIENT_SECRET: {
			code: exports.AuthErrorCode.MISSING_OAUTH_CLIENT_SECRET,
			message: "The OAuth configuration client secret is required to enable OIDC code flow."
		},
		MISSING_PROVIDER_ID: {
			code: exports.AuthErrorCode.MISSING_PROVIDER_ID,
			message: "A valid provider ID must be provided in the request."
		},
		MISSING_SAML_RELYING_PARTY_CONFIG: {
			code: exports.AuthErrorCode.MISSING_SAML_RELYING_PARTY_CONFIG,
			message: "The SAML configuration provided is missing a relying party configuration."
		},
		MAXIMUM_TEST_PHONE_NUMBER_EXCEEDED: {
			code: exports.AuthErrorCode.MAXIMUM_TEST_PHONE_NUMBER_EXCEEDED,
			message: "The maximum allowed number of test phone number / code pairs has been exceeded."
		},
		MAXIMUM_USER_COUNT_EXCEEDED: {
			code: exports.AuthErrorCode.MAXIMUM_USER_COUNT_EXCEEDED,
			message: "The maximum allowed number of users to import has been exceeded."
		},
		MISSING_UID: {
			code: exports.AuthErrorCode.MISSING_UID,
			message: "A uid identifier is required for the current operation."
		},
		OPERATION_NOT_ALLOWED: {
			code: exports.AuthErrorCode.OPERATION_NOT_ALLOWED,
			message: "The given sign-in provider is disabled for this Firebase project. Enable it in the Firebase console, under the sign-in method tab of the Auth section."
		},
		PHONE_NUMBER_ALREADY_EXISTS: {
			code: exports.AuthErrorCode.PHONE_NUMBER_ALREADY_EXISTS,
			message: "The user with the provided phone number already exists."
		},
		PROJECT_NOT_FOUND: {
			code: exports.AuthErrorCode.PROJECT_NOT_FOUND,
			message: "No Firebase project was found for the provided credential."
		},
		INSUFFICIENT_PERMISSION: {
			code: exports.AuthErrorCode.INSUFFICIENT_PERMISSION,
			message: "Credential implementation provided to initializeApp() via the \"credential\" property has insufficient permission to access the requested resource. See https://firebase.google.com/docs/admin/setup for details on how to authenticate this SDK with appropriate permissions."
		},
		QUOTA_EXCEEDED: {
			code: exports.AuthErrorCode.QUOTA_EXCEEDED,
			message: "The project quota for the specified operation has been exceeded."
		},
		SECOND_FACTOR_LIMIT_EXCEEDED: {
			code: exports.AuthErrorCode.SECOND_FACTOR_LIMIT_EXCEEDED,
			message: "The maximum number of allowed second factors on a user has been exceeded."
		},
		SECOND_FACTOR_UID_ALREADY_EXISTS: {
			code: exports.AuthErrorCode.SECOND_FACTOR_UID_ALREADY_EXISTS,
			message: "The specified second factor \"uid\" already exists."
		},
		SESSION_COOKIE_EXPIRED: {
			code: exports.AuthErrorCode.SESSION_COOKIE_EXPIRED,
			message: "The Firebase session cookie is expired."
		},
		SESSION_COOKIE_REVOKED: {
			code: exports.AuthErrorCode.SESSION_COOKIE_REVOKED,
			message: "The Firebase session cookie has been revoked."
		},
		TENANT_NOT_FOUND: {
			code: exports.AuthErrorCode.TENANT_NOT_FOUND,
			message: "There is no tenant corresponding to the provided identifier."
		},
		UID_ALREADY_EXISTS: {
			code: exports.AuthErrorCode.UID_ALREADY_EXISTS,
			message: "The user with the provided uid already exists."
		},
		UNAUTHORIZED_DOMAIN: {
			code: exports.AuthErrorCode.UNAUTHORIZED_DOMAIN,
			message: "The domain of the continue URL is not whitelisted. Whitelist the domain in the Firebase console."
		},
		UNSUPPORTED_FIRST_FACTOR: {
			code: exports.AuthErrorCode.UNSUPPORTED_FIRST_FACTOR,
			message: "A multi-factor user requires a supported first factor."
		},
		UNSUPPORTED_SECOND_FACTOR: {
			code: exports.AuthErrorCode.UNSUPPORTED_SECOND_FACTOR,
			message: "The request specified an unsupported type of second factor."
		},
		UNSUPPORTED_TENANT_OPERATION: {
			code: exports.AuthErrorCode.UNSUPPORTED_TENANT_OPERATION,
			message: "This operation is not supported in a multi-tenant context."
		},
		UNVERIFIED_EMAIL: {
			code: exports.AuthErrorCode.UNVERIFIED_EMAIL,
			message: "A verified email is required for the specified action. For example, a multi-factor user requires a verified email."
		},
		USER_NOT_FOUND: {
			code: exports.AuthErrorCode.USER_NOT_FOUND,
			message: "There is no user record corresponding to the provided identifier."
		},
		NOT_FOUND: {
			code: exports.AuthErrorCode.NOT_FOUND,
			message: "The requested resource was not found."
		},
		USER_DISABLED: {
			code: exports.AuthErrorCode.USER_DISABLED,
			message: "The user record is disabled."
		},
		USER_NOT_DISABLED: {
			code: exports.AuthErrorCode.USER_NOT_DISABLED,
			message: "The user must be disabled in order to bulk delete it (or you must pass force=true)."
		},
		INVALID_RECAPTCHA_ACTION: {
			code: exports.AuthErrorCode.INVALID_RECAPTCHA_ACTION,
			message: "reCAPTCHA action must be \"BLOCK\"."
		},
		INVALID_RECAPTCHA_ENFORCEMENT_STATE: {
			code: exports.AuthErrorCode.INVALID_RECAPTCHA_ENFORCEMENT_STATE,
			message: "reCAPTCHA enforcement state must be either \"OFF\", \"AUDIT\" or \"ENFORCE\"."
		},
		RECAPTCHA_NOT_ENABLED: {
			code: exports.AuthErrorCode.RECAPTCHA_NOT_ENABLED,
			message: "reCAPTCHA enterprise is not enabled."
		}
	};
	/** @const {Record<string, keyof typeof AuthErrorCode>} Auth server to client enum error codes. */
	var AUTH_SERVER_TO_CLIENT_CODE = {
		BILLING_NOT_ENABLED: "BILLING_NOT_ENABLED",
		CLAIMS_TOO_LARGE: "CLAIMS_TOO_LARGE",
		CONFIGURATION_EXISTS: "CONFIGURATION_EXISTS",
		CONFIGURATION_NOT_FOUND: "CONFIGURATION_NOT_FOUND",
		INSUFFICIENT_PERMISSION: "INSUFFICIENT_PERMISSION",
		INVALID_CONFIG: "INVALID_CONFIG",
		INVALID_CONFIG_ID: "INVALID_PROVIDER_ID",
		INVALID_CONTINUE_URI: "INVALID_CONTINUE_URI",
		INVALID_DYNAMIC_LINK_DOMAIN: "INVALID_DYNAMIC_LINK_DOMAIN",
		INVALID_HOSTING_LINK_DOMAIN: "INVALID_HOSTING_LINK_DOMAIN",
		DUPLICATE_EMAIL: "EMAIL_ALREADY_EXISTS",
		DUPLICATE_LOCAL_ID: "UID_ALREADY_EXISTS",
		DUPLICATE_MFA_ENROLLMENT_ID: "SECOND_FACTOR_UID_ALREADY_EXISTS",
		EMAIL_EXISTS: "EMAIL_ALREADY_EXISTS",
		EMAIL_NOT_FOUND: "EMAIL_NOT_FOUND",
		FORBIDDEN_CLAIM: "FORBIDDEN_CLAIM",
		INVALID_CLAIMS: "INVALID_CLAIMS",
		INVALID_DURATION: "INVALID_SESSION_COOKIE_DURATION",
		INVALID_EMAIL: "INVALID_EMAIL",
		INVALID_NEW_EMAIL: "INVALID_NEW_EMAIL",
		INVALID_DISPLAY_NAME: "INVALID_DISPLAY_NAME",
		INVALID_ID_TOKEN: "INVALID_ID_TOKEN",
		INVALID_NAME: "INVALID_NAME",
		INVALID_OAUTH_CLIENT_ID: "INVALID_OAUTH_CLIENT_ID",
		INVALID_PAGE_SELECTION: "INVALID_PAGE_TOKEN",
		INVALID_PHONE_NUMBER: "INVALID_PHONE_NUMBER",
		INVALID_PROJECT_ID: "INVALID_PROJECT_ID",
		INVALID_PROVIDER_ID: "INVALID_PROVIDER_ID",
		INVALID_SERVICE_ACCOUNT: "INVALID_CREDENTIAL",
		INVALID_TESTING_PHONE_NUMBER: "INVALID_TESTING_PHONE_NUMBER",
		INVALID_TENANT_TYPE: "INVALID_TENANT_TYPE",
		MISSING_ANDROID_PACKAGE_NAME: "MISSING_ANDROID_PACKAGE_NAME",
		MISSING_CONFIG: "MISSING_CONFIG",
		MISSING_CONFIG_ID: "MISSING_PROVIDER_ID",
		MISSING_DISPLAY_NAME: "MISSING_DISPLAY_NAME",
		MISSING_EMAIL: "MISSING_EMAIL",
		MISSING_IOS_BUNDLE_ID: "MISSING_IOS_BUNDLE_ID",
		MISSING_ISSUER: "MISSING_ISSUER",
		MISSING_LOCAL_ID: "MISSING_UID",
		MISSING_OAUTH_CLIENT_ID: "MISSING_OAUTH_CLIENT_ID",
		MISSING_PROVIDER_ID: "MISSING_PROVIDER_ID",
		MISSING_SAML_RELYING_PARTY_CONFIG: "MISSING_SAML_RELYING_PARTY_CONFIG",
		MISSING_USER_ACCOUNT: "MISSING_UID",
		OPERATION_NOT_ALLOWED: "OPERATION_NOT_ALLOWED",
		PERMISSION_DENIED: "INSUFFICIENT_PERMISSION",
		PHONE_NUMBER_EXISTS: "PHONE_NUMBER_ALREADY_EXISTS",
		PROJECT_NOT_FOUND: "PROJECT_NOT_FOUND",
		QUOTA_EXCEEDED: "QUOTA_EXCEEDED",
		SECOND_FACTOR_LIMIT_EXCEEDED: "SECOND_FACTOR_LIMIT_EXCEEDED",
		TENANT_NOT_FOUND: "TENANT_NOT_FOUND",
		TENANT_ID_MISMATCH: "MISMATCHING_TENANT_ID",
		TOKEN_EXPIRED: "ID_TOKEN_EXPIRED",
		UNAUTHORIZED_DOMAIN: "UNAUTHORIZED_DOMAIN",
		UNSUPPORTED_FIRST_FACTOR: "UNSUPPORTED_FIRST_FACTOR",
		UNSUPPORTED_SECOND_FACTOR: "UNSUPPORTED_SECOND_FACTOR",
		UNSUPPORTED_TENANT_OPERATION: "UNSUPPORTED_TENANT_OPERATION",
		UNVERIFIED_EMAIL: "UNVERIFIED_EMAIL",
		USER_NOT_FOUND: "USER_NOT_FOUND",
		USER_DISABLED: "USER_DISABLED",
		WEAK_PASSWORD: "INVALID_PASSWORD",
		INVALID_RECAPTCHA_ACTION: "INVALID_RECAPTCHA_ACTION",
		INVALID_RECAPTCHA_ENFORCEMENT_STATE: "INVALID_RECAPTCHA_ENFORCEMENT_STATE",
		RECAPTCHA_NOT_ENABLED: "RECAPTCHA_NOT_ENABLED"
	};
	exports.FirebaseAuthError = class FirebaseAuthError extends error_1.FirebaseError {
		/**
		* Creates the developer-facing error corresponding to the backend error code.
		*
		* @param serverErrorCode - The server error code.
		* @param [message] The error message. The default message is used
		*     if not provided.
		* @param [serverError] The error's raw server response.
		* @returns The corresponding developer-facing error.
		* @internal
		*/
		static fromServerError(serverErrorCode, message, serverError) {
			const colonSeparator = (serverErrorCode || "").indexOf(":");
			let customMessage = null;
			if (colonSeparator !== -1) {
				customMessage = serverErrorCode.substring(colonSeparator + 1).trim();
				serverErrorCode = serverErrorCode.substring(0, colonSeparator).trim();
			}
			const clientCodeKey = AUTH_SERVER_TO_CLIENT_CODE[serverErrorCode] || "INTERNAL_ERROR";
			const error = (0, deep_copy_1.deepCopy)(exports.authClientErrorCode[clientCodeKey]);
			error.message = customMessage || message || error.message;
			error.cause = serverError;
			error.httpResponse = serverError?.response ? (0, error_1.toHttpResponse)(serverError.response) : void 0;
			return new FirebaseAuthError(error);
		}
		/**
		* @param info - The error code info.
		* @param message - The error message. This will override the default message if provided.
		*/
		constructor(info, message) {
			super({
				code: `auth/${info.code}`,
				message: message || info.message,
				httpResponse: info.httpResponse,
				cause: info.cause
			});
			/** @internal */
			this.codePrefix = "auth";
		}
	};
}));
//#endregion
//#region node_modules/firebase-admin/lib/utils/api-request.js
/*! firebase-admin v14.2.0 */
var require_api_request = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2017 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.Http2SessionHandler = exports.ExponentialBackoffPoller = exports.ApiSettings = exports.AuthorizedHttp2Client = exports.AuthorizedHttpClient = exports.Http2Client = exports.HttpClient = exports.RequestClient = exports.RequestResponseError = void 0;
	exports.defaultRetryConfig = defaultRetryConfig;
	exports.parseHttpResponse = parseHttpResponse;
	var error_1 = require_error$4();
	var error_2 = require_error$3();
	var validator = require_validator();
	var http$1 = __require("http");
	var https$1 = __require("https");
	var http2 = __require("http2");
	var events_1$2 = __require("events");
	var credential_internal_1 = require_credential_internal();
	var index_1 = require_utils$2();
	var DefaultRequestResponse = class {
		/**
		* Constructs a new `RequestResponse` from the given `LowLevelResponse`.
		*/
		constructor(resp) {
			this.status = resp.status;
			this.headers = resp.headers;
			this.text = resp.data;
			this.config = resp.config;
			try {
				if (!resp.data) throw new error_2.FirebaseAppError({
					code: error_2.AppErrorCode.INTERNAL_ERROR,
					message: "HTTP response missing data."
				});
				this.parsedData = JSON.parse(resp.data);
			} catch (err) {
				this.parsedData = void 0;
				this.parseError = err;
			}
		}
		get data() {
			if (this.isJson()) return this.parsedData;
			throw new error_2.FirebaseAppError({
				code: error_2.AppErrorCode.UNABLE_TO_PARSE_RESPONSE,
				message: "Error while parsing response data",
				cause: this.parseError,
				httpResponse: (0, error_1.toHttpResponse)(this)
			});
		}
		isJson() {
			return typeof this.parsedData !== "undefined";
		}
	};
	/**
	* Represents a multipart HTTP or HTTP/2 response. Parts that constitute the response body can be accessed
	* via the multipart getter. Getters for text and data throw errors.
	*/
	var MultipartRequestResponse = class {
		constructor(resp) {
			this.status = resp.status;
			this.headers = resp.headers;
			this.multipart = resp.multipart;
			this.config = resp.config;
		}
		get text() {
			throw new error_2.FirebaseAppError({
				code: error_2.AppErrorCode.UNABLE_TO_PARSE_RESPONSE,
				message: "Unable to parse multipart payload as text"
			});
		}
		get data() {
			throw new error_2.FirebaseAppError({
				code: error_2.AppErrorCode.UNABLE_TO_PARSE_RESPONSE,
				message: "Unable to parse multipart payload as JSON"
			});
		}
		isJson() {
			return false;
		}
	};
	var RequestResponseError = class RequestResponseError extends Error {
		constructor(response) {
			super(`Server responded with status ${response.status}.`);
			this.response = response;
			Object.setPrototypeOf(this, RequestResponseError.prototype);
		}
	};
	exports.RequestResponseError = RequestResponseError;
	/**
	* Default retry configuration for HTTP and HTTP/2 requests. Retries up to 4 times on connection reset and timeout
	* errors as well as 503 errors. Exposed as a function to ensure that every `RequestClient` gets its own `RetryConfig`
	* instance.
	*/
	function defaultRetryConfig() {
		return {
			maxRetries: 4,
			statusCodes: [503],
			ioErrorCodes: ["ECONNRESET", "ETIMEDOUT"],
			backOffFactor: .5,
			maxDelayInMillis: 6e4
		};
	}
	/**
	* Ensures that the given `RetryConfig` object is valid.
	*
	* @param retry - The configuration to be validated.
	*/
	function validateRetryConfig(retry) {
		if (!validator.isNumber(retry.maxRetries) || retry.maxRetries < 0) throw new error_2.FirebaseAppError({
			code: error_2.AppErrorCode.INVALID_ARGUMENT,
			message: "maxRetries must be a non-negative integer"
		});
		if (typeof retry.backOffFactor !== "undefined") {
			if (!validator.isNumber(retry.backOffFactor) || retry.backOffFactor < 0) throw new error_2.FirebaseAppError({
				code: error_2.AppErrorCode.INVALID_ARGUMENT,
				message: "backOffFactor must be a non-negative number"
			});
		}
		if (!validator.isNumber(retry.maxDelayInMillis) || retry.maxDelayInMillis < 0) throw new error_2.FirebaseAppError({
			code: error_2.AppErrorCode.INVALID_ARGUMENT,
			message: "maxDelayInMillis must be a non-negative integer"
		});
		if (typeof retry.statusCodes !== "undefined" && !validator.isArray(retry.statusCodes)) throw new error_2.FirebaseAppError({
			code: error_2.AppErrorCode.INVALID_ARGUMENT,
			message: "statusCodes must be an array"
		});
		if (typeof retry.ioErrorCodes !== "undefined" && !validator.isArray(retry.ioErrorCodes)) throw new error_2.FirebaseAppError({
			code: error_2.AppErrorCode.INVALID_ARGUMENT,
			message: "ioErrorCodes must be an array"
		});
	}
	var RequestClient = class {
		constructor(retry = defaultRetryConfig()) {
			if (retry) {
				this.retry = retry;
				validateRetryConfig(this.retry);
			}
		}
		createRequestResponse(resp) {
			if (resp.multipart) return new MultipartRequestResponse(resp);
			return new DefaultRequestResponse(resp);
		}
		waitForRetry(delayMillis) {
			if (delayMillis > 0) return new Promise((resolve) => {
				setTimeout(resolve, delayMillis);
			});
			return Promise.resolve();
		}
		/**
		* Checks if a failed request is eligible for a retry, and if so returns the duration to wait before initiating
		* the retry.
		*
		* @param retryAttempts - Number of retries completed up to now.
		* @param err - The last encountered error.
		* @returns A 2-tuple where the 1st element is the duration to wait before another retry, and the
		*     2nd element is a boolean indicating whether the request is eligible for a retry or not.
		*/
		getRetryDelayMillis(retryAttempts, err) {
			if (!this.isRetryEligible(retryAttempts, err)) return [0, false];
			const response = err.response;
			if (response && response.headers["retry-after"]) {
				const delayMillis = this.parseRetryAfterIntoMillis(response.headers["retry-after"]);
				if (delayMillis > 0) return [delayMillis, true];
			}
			return [this.backOffDelayMillis(retryAttempts), true];
		}
		isRetryEligible(retryAttempts, err) {
			if (!this.retry) return false;
			if (retryAttempts >= this.retry.maxRetries) return false;
			if (err.response) return (this.retry.statusCodes || []).indexOf(err.response.status) !== -1;
			if (err.code) return (this.retry.ioErrorCodes || []).indexOf(err.code) !== -1;
			return false;
		}
		/**???
		* Parses the Retry-After header as a milliseconds value. Return value is negative if the Retry-After header
		* contains an expired timestamp or otherwise malformed.
		*/
		parseRetryAfterIntoMillis(retryAfter) {
			const delaySeconds = parseInt(retryAfter, 10);
			if (!isNaN(delaySeconds)) return delaySeconds * 1e3;
			const date = new Date(retryAfter);
			if (!isNaN(date.getTime())) return date.getTime() - Date.now();
			return -1;
		}
		backOffDelayMillis(retryAttempts) {
			if (retryAttempts === 0) return 0;
			if (!this.retry) throw new error_2.FirebaseAppError({
				code: error_2.AppErrorCode.INTERNAL_ERROR,
				message: "Expected this.retry to exist."
			});
			const backOffFactor = this.retry.backOffFactor || 0;
			const delayInSeconds = 2 ** retryAttempts * backOffFactor;
			return Math.min(delayInSeconds * 1e3, this.retry.maxDelayInMillis);
		}
	};
	exports.RequestClient = RequestClient;
	var HttpClient = class extends RequestClient {
		constructor(retry) {
			super(retry);
		}
		/**
		* Sends an HTTP request to a remote server. If the server responds with a successful response (2xx), the returned
		* promise resolves with an `RequestResponse`. If the server responds with an error (3xx, 4xx, 5xx), the promise
		* rejects with an `RequestResponseError`. In case of all other errors, the promise rejects with a `FirebaseAppError`.
		* If a request fails due to a low-level network error, the client transparently retries the request once before
		* rejecting the promise.
		*
		* If the request data is specified as an object, it will be serialized into a JSON string. The application/json
		* content-type header will also be automatically set in this case. For all other payload types, the content-type
		* header should be explicitly set by the caller. To send a JSON leaf value (e.g. "foo", 5), parse it into JSON,
		* and pass as a string or a Buffer along with the appropriate content-type header.
		*
		* @param config - HTTP request to be sent.
		* @returns A promise that resolves with the response details.
		*/
		send(config) {
			return this.sendWithRetry(config);
		}
		/**
		* Sends an HTTP request. In the event of an error, retries the HTTP request according to the
		* `RetryConfig` set on the `HttpClient`.
		*
		* @param config - HTTP request to be sent.
		* @param retryAttempts - Number of retries performed up to now.
		* @returns A promise that resolves with the response details.
		*/
		sendWithRetry(config, retryAttempts = 0) {
			return AsyncHttpCall.invoke(config).then((resp) => {
				return this.createRequestResponse(resp);
			}).catch((err) => {
				const [delayMillis, canRetry] = this.getRetryDelayMillis(retryAttempts, err);
				if (canRetry && this.retry && delayMillis <= this.retry.maxDelayInMillis) return this.waitForRetry(delayMillis).then(() => {
					return this.sendWithRetry(config, retryAttempts + 1);
				});
				if (err.response) throw new RequestResponseError(this.createRequestResponse(err.response));
				if (err.code === "ETIMEDOUT") throw new error_2.FirebaseAppError({
					code: error_2.AppErrorCode.NETWORK_TIMEOUT,
					message: `Error while making request: ${err.message}.`,
					cause: err
				});
				throw new error_2.FirebaseAppError({
					code: error_2.AppErrorCode.NETWORK_ERROR,
					message: `Error while making request: ${err.message}. Error code: ${err.code}`,
					cause: err
				});
			});
		}
	};
	exports.HttpClient = HttpClient;
	var Http2Client = class extends RequestClient {
		constructor(retry = defaultRetryConfig()) {
			super(retry);
		}
		/**
		* Sends an HTTP/2 request to a remote server. If the server responds with a successful response (2xx), the returned
		* promise resolves with an `RequestResponse`. If the server responds with an error (3xx, 4xx, 5xx), the promise
		* rejects with an `RequestResponseError`. In case of all other errors, the promise rejects with a `FirebaseAppError`.
		* If a request fails due to a low-level network error, the client transparently retries the request once before
		* rejecting the promise.
		*
		* If the request data is specified as an object, it will be serialized into a JSON string. The application/json
		* content-type header will also be automatically set in this case. For all other payload types, the content-type
		* header should be explicitly set by the caller. To send a JSON leaf value (e.g. "foo", 5), parse it into JSON,
		* and pass as a string or a Buffer along with the appropriate content-type header.
		*
		* @param config - HTTP/2 request to be sent.
		* @returns A promise that resolves with the response details.
		*/
		send(config) {
			return this.sendWithRetry(config);
		}
		/**
		* Sends an HTTP/2 request. In the event of an error, retries the HTTP/2 request according to the
		* `RetryConfig` set on the `Http2Client`.
		*
		* @param config - HTTP/2 request to be sent.
		* @param retryAttempts - Number of retries performed up to now.
		* @returns A promise that resolves with the response details.
		*/
		sendWithRetry(config, retryAttempts = 0) {
			return AsyncHttp2Call.invoke(config).then((resp) => {
				return this.createRequestResponse(resp);
			}).catch((err) => {
				const [delayMillis, canRetry] = this.getRetryDelayMillis(retryAttempts, err);
				if (canRetry && this.retry && delayMillis <= this.retry.maxDelayInMillis) return this.waitForRetry(delayMillis).then(() => {
					return this.sendWithRetry(config, retryAttempts + 1);
				});
				if (err.response) throw new RequestResponseError(this.createRequestResponse(err.response));
				if (err.code === "ETIMEDOUT") throw new error_2.FirebaseAppError({
					code: error_2.AppErrorCode.NETWORK_TIMEOUT,
					message: `Error while making request: ${err.message}.`,
					cause: err
				});
				throw new error_2.FirebaseAppError({
					code: error_2.AppErrorCode.NETWORK_ERROR,
					message: `Error while making request: ${err.message}. Error code: ${err.code}`,
					cause: err
				});
			});
		}
	};
	exports.Http2Client = Http2Client;
	/**
	* Parses a full HTTP or HTTP/2 response message containing both a header and a body.
	*
	* @param response - The HTTP or HTTP/2 response to be parsed.
	* @param config - The request configuration that resulted in the HTTP or HTTP/2 response.
	* @returns An object containing the response's parsed status, headers and the body.
	*/
	function parseHttpResponse(response, config) {
		const responseText = validator.isBuffer(response) ? response.toString("utf-8") : response;
		const endOfHeaderPos = responseText.indexOf("\r\n\r\n");
		const headerLines = responseText.substring(0, endOfHeaderPos).split("\r\n");
		const status = headerLines[0].trim().split(/\s/)[1];
		const headers = {};
		headerLines.slice(1).forEach((line) => {
			const colonPos = line.indexOf(":");
			const name = line.substring(0, colonPos).trim().toLowerCase();
			const value = line.substring(colonPos + 1).trim();
			headers[name] = value;
		});
		let data = responseText.substring(endOfHeaderPos + 4);
		if (data.endsWith("\n")) data = data.slice(0, -1);
		if (data.endsWith("\r")) data = data.slice(0, -1);
		const lowLevelResponse = {
			status: parseInt(status, 10),
			headers,
			data,
			config,
			request: null
		};
		if (!validator.isNumber(lowLevelResponse.status)) throw new error_2.FirebaseAppError({
			code: error_2.AppErrorCode.INTERNAL_ERROR,
			message: "Malformed HTTP status line."
		});
		return new DefaultRequestResponse(lowLevelResponse);
	}
	/**
	* A helper class for common functionality needed to send requests over the wire.
	* It also wraps the callback API of the Node.js standard library in a more flexible Promise API.
	*/
	var AsyncRequestCall = class {
		constructor(configImpl) {
			this.configImpl = configImpl;
		}
		/**
		* Extracts multipart boundary from the HTTP header. The content-type header of a multipart
		* response has the form 'multipart/subtype; boundary=string'.
		*
		* If the content-type header does not exist, or does not start with
		* 'multipart/', then null will be returned.
		*/
		getMultipartBoundary(headers) {
			const contentType = headers["content-type"];
			if (!contentType || !contentType.startsWith("multipart/")) return null;
			return contentType.split(";").slice(1).map((segment) => segment.trim().split("=")).reduce((curr, params) => {
				if (params.length === 2) {
					const keyValuePair = {};
					keyValuePair[params[0]] = params[1];
					return Object.assign(curr, keyValuePair);
				}
				return curr;
			}, {}).boundary;
		}
		handleMultipartResponse(response, respStream, boundary) {
			const multipartParser = new (require_main()).Dicer({ boundary });
			const responseBuffer = [];
			multipartParser.on("part", (part) => {
				const tempBuffers = [];
				part.on("data", (partData) => {
					tempBuffers.push(partData);
				});
				part.on("end", () => {
					responseBuffer.push(Buffer.concat(tempBuffers));
				});
			});
			multipartParser.on("finish", () => {
				response.data = void 0;
				response.multipart = responseBuffer;
				this.finalizeResponse(response);
			});
			respStream.pipe(multipartParser);
		}
		handleRegularResponse(response, respStream) {
			const responseBuffer = [];
			respStream.on("data", (chunk) => {
				responseBuffer.push(chunk);
			});
			respStream.on("error", (err) => {
				const req = response.request;
				if (req && req.destroyed) return;
				this.enhanceAndReject(err, null, req);
			});
			respStream.on("end", () => {
				response.data = Buffer.concat(responseBuffer).toString();
				this.finalizeResponse(response);
			});
		}
		/**
		* Finalizes the current request call in-flight by either resolving or rejecting the associated
		* promise. In the event of an error, adds additional useful information to the returned error.
		*/
		finalizeResponse(response) {
			if (response.status >= 200 && response.status < 300) this.resolve(response);
			else this.rejectWithError("Request failed with status code " + response.status, null, response.request, response);
		}
		/**
		* Creates a new error from the given message, and enhances it with other information available.
		* Then the promise associated with this request call is rejected with the resulting error.
		*/
		rejectWithError(message, code, request, response) {
			const error = new Error(message);
			this.enhanceAndReject(error, code, request, response);
		}
		enhanceAndReject(error, code, request, response) {
			this.reject(this.enhanceError(error, code, request, response));
		}
		/**
		* Enhances the given error by adding more information to it. Specifically, the request config,
		* the underlying request and response will be attached to the error.
		*/
		enhanceError(error, code, request, response) {
			error.config = this.configImpl;
			if (code) error.code = code;
			error.request = request;
			error.response = response;
			return error;
		}
	};
	/**
	* A helper class for sending HTTP requests over the wire. This is a wrapper around the standard
	* http and https packages of Node.js, providing content processing, timeouts and error handling.
	* It also wraps the callback API of the Node.js standard library in a more flexible Promise API.
	*/
	var AsyncHttpCall = class AsyncHttpCall extends AsyncRequestCall {
		/**
		* Sends an HTTP request based on the provided configuration.
		*/
		static invoke(config) {
			return new AsyncHttpCall(config).promise;
		}
		constructor(config) {
			const httpConfigImpl = new HttpRequestConfigImpl(config);
			super(httpConfigImpl);
			try {
				this.httpConfigImpl = httpConfigImpl;
				this.options = this.httpConfigImpl.buildRequestOptions();
				if (!validator.isNonNullObject(this.options.headers)) this.options.headers = {};
				this.entity = this.httpConfigImpl.buildEntity(this.options.headers);
				this.promise = new Promise((resolve, reject) => {
					this.resolve = resolve;
					this.reject = reject;
					this.execute();
				});
			} catch (err) {
				this.promise = Promise.reject(this.enhanceError(err, null));
			}
		}
		execute() {
			const req = (this.options.protocol === "https:" ? https$1 : http$1).request(this.options, (res) => {
				this.handleResponse(res, req);
			});
			req.on("error", (err) => {
				if (req.aborted) return;
				this.enhanceAndReject(err, null, req);
			});
			const timeout = this.httpConfigImpl.timeout;
			const timeoutCallback = () => {
				req.destroy();
				this.rejectWithError(`timeout of ${timeout}ms exceeded`, "ETIMEDOUT", req);
			};
			if (timeout) req.setTimeout(timeout, timeoutCallback);
			req.end(this.entity);
		}
		handleResponse(res, req) {
			if (req.aborted) return;
			if (!res.statusCode) throw new error_2.FirebaseAppError({
				code: error_2.AppErrorCode.INTERNAL_ERROR,
				message: "Expected a statusCode on the response from a ClientRequest"
			});
			const response = {
				status: res.statusCode,
				headers: res.headers,
				request: req,
				data: void 0,
				config: this.httpConfigImpl
			};
			const boundary = this.getMultipartBoundary(res.headers);
			const respStream = this.uncompressResponse(res);
			if (boundary) this.handleMultipartResponse(response, respStream, boundary);
			else this.handleRegularResponse(response, respStream);
		}
		uncompressResponse(res) {
			let respStream = res;
			if (res.headers["content-encoding"] && [
				"gzip",
				"compress",
				"deflate"
			].indexOf(res.headers["content-encoding"]) !== -1) {
				const zlib = __require("zlib");
				respStream = respStream.pipe(zlib.createUnzip());
				delete res.headers["content-encoding"];
			}
			return respStream;
		}
	};
	var AsyncHttp2Call = class AsyncHttp2Call extends AsyncRequestCall {
		/**
		* Sends an HTTP2 request based on the provided configuration.
		*/
		static invoke(config) {
			return new AsyncHttp2Call(config).promise;
		}
		constructor(config) {
			const http2ConfigImpl = new Http2RequestConfigImpl(config);
			super(http2ConfigImpl);
			try {
				this.http2ConfigImpl = http2ConfigImpl;
				this.options = this.http2ConfigImpl.buildRequestOptions();
				if (!validator.isNonNullObject(this.options.headers)) this.options.headers = {};
				this.entity = this.http2ConfigImpl.buildEntity(this.options.headers);
				this.promise = new Promise((resolve, reject) => {
					this.resolve = resolve;
					this.reject = reject;
					this.execute();
				});
			} catch (err) {
				this.promise = Promise.reject(this.enhanceError(err, null));
			}
		}
		execute() {
			const req = this.http2ConfigImpl.http2SessionHandler.session.request({
				":method": this.options.method,
				":scheme": this.options.protocol,
				":path": this.options.path,
				...this.options.headers
			});
			req.on("response", (headers) => {
				this.handleHttp2Response(headers, req);
			});
			req.on("error", (err) => {
				if (req.aborted) return;
				this.enhanceAndReject(err, null, req);
			});
			const timeout = this.http2ConfigImpl.timeout;
			const timeoutCallback = () => {
				req.destroy();
				this.rejectWithError(`timeout of ${timeout}ms exceeded`, "ETIMEDOUT", req);
			};
			if (timeout) req.setTimeout(timeout, timeoutCallback);
			req.end(this.entity);
		}
		handleHttp2Response(headers, stream) {
			if (stream.aborted) return;
			if (!headers[":status"]) throw new error_2.FirebaseAppError({
				code: error_2.AppErrorCode.INTERNAL_ERROR,
				message: "Expected a statusCode on the response from a ClientRequest"
			});
			const response = {
				status: headers[":status"],
				headers,
				request: stream,
				data: void 0,
				config: this.http2ConfigImpl
			};
			const boundary = this.getMultipartBoundary(headers);
			const respStream = this.uncompressResponse(headers, stream);
			if (boundary) this.handleMultipartResponse(response, respStream, boundary);
			else this.handleRegularResponse(response, respStream);
		}
		uncompressResponse(headers, stream) {
			let respStream = stream;
			if (headers["content-encoding"] && [
				"gzip",
				"compress",
				"deflate"
			].indexOf(headers["content-encoding"]) !== -1) {
				const zlib = __require("zlib");
				respStream = respStream.pipe(zlib.createUnzip());
				delete headers["content-encoding"];
			}
			return respStream;
		}
	};
	/**
	* An adapter class with common functionality needed to extract options and entity data from a `RequestConfig`.
	*/
	var BaseRequestConfigImpl = class {
		constructor(config) {
			this.config = config;
			this.config = config;
		}
		get method() {
			return this.config.method;
		}
		get url() {
			return this.config.url;
		}
		get headers() {
			return this.config.headers;
		}
		get data() {
			return this.config.data;
		}
		get timeout() {
			return this.config.timeout;
		}
		buildEntity(headers) {
			let data;
			if (!this.hasEntity() || !this.isEntityEnclosingRequest()) return data;
			if (validator.isBuffer(this.data)) data = this.data;
			else if (validator.isObject(this.data)) {
				data = Buffer.from(JSON.stringify(this.data), "utf-8");
				if (typeof headers["content-type"] === "undefined") headers["content-type"] = "application/json;charset=utf-8";
			} else if (validator.isString(this.data)) data = Buffer.from(this.data, "utf-8");
			else throw new Error("Request data must be a string, a Buffer or a json serializable object");
			headers["Content-Length"] = data.length.toString();
			return data;
		}
		buildUrl() {
			const fullUrl = this.urlWithProtocol();
			const parsedUrl = new URL(fullUrl);
			if (!this.hasEntity() || this.isEntityEnclosingRequest()) return parsedUrl;
			if (!validator.isObject(this.data)) throw new Error(`${this.method} requests cannot have a body`);
			const dataObj = this.data;
			for (const key in dataObj) if (Object.prototype.hasOwnProperty.call(dataObj, key)) parsedUrl.searchParams.append(key, dataObj[key]);
			return parsedUrl;
		}
		urlWithProtocol() {
			const fullUrl = this.url;
			if (fullUrl.startsWith("http://") || fullUrl.startsWith("https://")) return fullUrl;
			return `https://${fullUrl}`;
		}
		hasEntity() {
			return !!this.data;
		}
		isEntityEnclosingRequest() {
			return this.method !== "GET" && this.method !== "HEAD";
		}
	};
	/**
	* An adapter class for extracting options and entity data from an `HttpRequestConfig`.
	*/
	var HttpRequestConfigImpl = class extends BaseRequestConfigImpl {
		constructor(httpConfig) {
			super(httpConfig);
			this.httpConfig = httpConfig;
		}
		get httpAgent() {
			return this.httpConfig.httpAgent;
		}
		buildRequestOptions() {
			const parsed = this.buildUrl();
			const protocol = parsed.protocol;
			let port = parsed.port;
			if (!port) port = protocol === "https:" ? "443" : "80";
			return {
				protocol,
				hostname: parsed.hostname,
				port,
				path: `${parsed.pathname}${parsed.search}`,
				method: this.method,
				agent: this.httpAgent,
				headers: Object.assign({}, this.headers)
			};
		}
	};
	/**
	* An adapter class for extracting options and entity data from an `Http2RequestConfig`.
	*/
	var Http2RequestConfigImpl = class extends BaseRequestConfigImpl {
		constructor(http2Config) {
			super(http2Config);
			this.http2Config = http2Config;
		}
		get http2SessionHandler() {
			return this.http2Config.http2SessionHandler;
		}
		buildRequestOptions() {
			const parsed = this.buildUrl();
			return {
				protocol: parsed.protocol,
				path: `${parsed.pathname}${parsed.search}`,
				method: this.method,
				headers: Object.assign({}, this.headers)
			};
		}
	};
	var AuthorizedHttpClient = class extends HttpClient {
		constructor(app) {
			super();
			this.app = app;
		}
		send(request) {
			return this.getToken().then((token) => {
				const requestCopy = Object.assign({}, request);
				requestCopy.headers = Object.assign({}, request.headers);
				const authHeader = "Authorization";
				requestCopy.headers[authHeader] = `Bearer ${token}`;
				let quotaProjectId;
				if (this.app.options.credential instanceof credential_internal_1.ApplicationDefaultCredential) quotaProjectId = this.app.options.credential.getQuotaProjectId();
				quotaProjectId = process.env.GOOGLE_CLOUD_QUOTA_PROJECT || quotaProjectId;
				if (!requestCopy.headers["x-goog-user-project"] && validator.isNonEmptyString(quotaProjectId)) requestCopy.headers["x-goog-user-project"] = quotaProjectId;
				if (!requestCopy.httpAgent && this.app.options.httpAgent) requestCopy.httpAgent = this.app.options.httpAgent;
				if (!requestCopy.headers["X-Goog-Api-Client"]) requestCopy.headers["X-Goog-Api-Client"] = (0, index_1.getMetricsHeader)();
				return super.send(requestCopy);
			});
		}
		getToken() {
			return this.app.INTERNAL.getToken().then((accessTokenObj) => accessTokenObj.accessToken);
		}
	};
	exports.AuthorizedHttpClient = AuthorizedHttpClient;
	var AuthorizedHttp2Client = class extends Http2Client {
		constructor(app) {
			super();
			this.app = app;
		}
		send(request) {
			return this.getToken().then((token) => {
				const requestCopy = Object.assign({}, request);
				requestCopy.headers = Object.assign({}, request.headers);
				const authHeader = "Authorization";
				requestCopy.headers[authHeader] = `Bearer ${token}`;
				let quotaProjectId;
				if (this.app.options.credential instanceof credential_internal_1.ApplicationDefaultCredential) quotaProjectId = this.app.options.credential.getQuotaProjectId();
				quotaProjectId = process.env.GOOGLE_CLOUD_QUOTA_PROJECT || quotaProjectId;
				if (!requestCopy.headers["x-goog-user-project"] && validator.isNonEmptyString(quotaProjectId)) requestCopy.headers["x-goog-user-project"] = quotaProjectId;
				if (!requestCopy.headers["X-Goog-Api-Client"]) requestCopy.headers["X-Goog-Api-Client"] = (0, index_1.getMetricsHeader)();
				return super.send(requestCopy);
			});
		}
		getToken() {
			return this.app.INTERNAL.getToken().then((accessTokenObj) => accessTokenObj.accessToken);
		}
	};
	exports.AuthorizedHttp2Client = AuthorizedHttp2Client;
	/**
	* Class that defines all the settings for the backend API endpoint.
	*
	* @param endpoint - The Firebase Auth backend endpoint.
	* @param httpMethod - The HTTP method for that endpoint.
	* @constructor
	*/
	var ApiSettings = class {
		constructor(endpoint, httpMethod = "POST") {
			this.endpoint = endpoint;
			this.httpMethod = httpMethod;
			this.setRequestValidator(null).setResponseValidator(null);
		}
		/** @returns The backend API endpoint. */
		getEndpoint() {
			return this.endpoint;
		}
		/** @returns The request HTTP method. */
		getHttpMethod() {
			return this.httpMethod;
		}
		/**
		* @param requestValidator - The request validator.
		* @returns The current API settings instance.
		*/
		setRequestValidator(requestValidator) {
			const nullFunction = () => void 0;
			this.requestValidator = requestValidator || nullFunction;
			return this;
		}
		/** @returns The request validator. */
		getRequestValidator() {
			return this.requestValidator;
		}
		/**
		* @param responseValidator - The response validator.
		* @returns The current API settings instance.
		*/
		setResponseValidator(responseValidator) {
			const nullFunction = () => void 0;
			this.responseValidator = responseValidator || nullFunction;
			return this;
		}
		/** @returns The response validator. */
		getResponseValidator() {
			return this.responseValidator;
		}
	};
	exports.ApiSettings = ApiSettings;
	/**
	* Class used for polling an endpoint with exponential backoff.
	*
	* Example usage:
	* ```
	* const poller = new ExponentialBackoffPoller();
	* poller
	*     .poll(() => {
	*       return myRequestToPoll()
	*           .then((responseData: any) => {
	*             if (!isValid(responseData)) {
	*               // Continue polling.
	*               return null;
	*             }
	*
	*             // Polling complete. Resolve promise with final response data.
	*             return responseData;
	*           });
	*     })
	*     .then((responseData: any) => {
	*       console.log(`Final response: ${responseData}`);
	*     });
	* ```
	*/
	var ExponentialBackoffPoller = class extends events_1$2.EventEmitter {
		constructor(initialPollingDelayMillis = 1e3, maxPollingDelayMillis = 1e4, masterTimeoutMillis = 6e4) {
			super();
			this.initialPollingDelayMillis = initialPollingDelayMillis;
			this.maxPollingDelayMillis = maxPollingDelayMillis;
			this.masterTimeoutMillis = masterTimeoutMillis;
			this.numTries = 0;
			this.completed = false;
		}
		/**
		* Poll the provided callback with exponential backoff.
		*
		* @param callback - The callback to be called for each poll. If the
		*     callback resolves to a falsey value, polling will continue. Otherwise, the truthy
		*     resolution will be used to resolve the promise returned by this method.
		* @returns A Promise which resolves to the truthy value returned by the provided
		*     callback when polling is complete.
		*/
		poll(callback) {
			if (this.pollCallback) throw new Error("poll() can only be called once per instance of ExponentialBackoffPoller");
			this.pollCallback = callback;
			this.on("poll", this.repoll);
			this.masterTimer = setTimeout(() => {
				if (this.completed) return;
				this.markCompleted();
				this.reject(/* @__PURE__ */ new Error("ExponentialBackoffPoller deadline exceeded - Master timeout reached"));
			}, this.masterTimeoutMillis);
			return new Promise((resolve, reject) => {
				this.resolve = resolve;
				this.reject = reject;
				this.repoll();
			});
		}
		repoll() {
			this.pollCallback().then((result) => {
				if (this.completed) return;
				if (!result) {
					this.repollTimer = setTimeout(() => this.emit("poll"), this.getPollingDelayMillis());
					this.numTries++;
					return;
				}
				this.markCompleted();
				this.resolve(result);
			}).catch((err) => {
				if (this.completed) return;
				this.markCompleted();
				this.reject(err);
			});
		}
		getPollingDelayMillis() {
			const increasedPollingDelay = Math.pow(2, this.numTries) * this.initialPollingDelayMillis;
			return Math.min(increasedPollingDelay, this.maxPollingDelayMillis);
		}
		markCompleted() {
			this.completed = true;
			if (this.masterTimer) clearTimeout(this.masterTimer);
			if (this.repollTimer) clearTimeout(this.repollTimer);
		}
	};
	exports.ExponentialBackoffPoller = ExponentialBackoffPoller;
	var Http2SessionHandler = class {
		constructor(url) {
			this.sessionErrors = [];
			this.createSession(url);
		}
		createSession(url) {
			if (!this.http2Session || this.isCurrentSessionClosed) {
				this.sessionErrors = [];
				const opts = {
					peerMaxConcurrentStreams: 100,
					ALPNProtocols: ["h2"]
				};
				this.http2Session = http2.connect(url, opts);
				this.http2Session.on("goaway", (errorCode, _, opaqueData) => {
					const error = new error_2.FirebaseAppError({
						code: error_2.AppErrorCode.NETWORK_ERROR,
						message: `Error while making requests: GOAWAY - ${opaqueData?.toString()}, Error code: ${errorCode}`
					});
					this.sessionErrors.push(error);
				});
				this.http2Session.on("error", (error) => {
					const codePart = error?.code ? `${error.code} - ` : "";
					let errorMessage;
					if ((error instanceof AggregateError || error?.name === "AggregateError") && Array.isArray(error.errors)) errorMessage = `Session error while making requests: ${codePart}${error.name}: [${error.errors.map((e) => e.message).join(", ")}]`;
					else errorMessage = `Session error while making requests: ${codePart}${error?.message || "Unknown error"}`;
					const appError = new error_2.FirebaseAppError({
						code: error_2.AppErrorCode.NETWORK_ERROR,
						message: errorMessage,
						cause: error
					});
					this.sessionErrors.push(appError);
				});
			}
			return this.http2Session;
		}
		getErrors() {
			return this.sessionErrors;
		}
		get session() {
			return this.http2Session;
		}
		get isCurrentSessionClosed() {
			return !!this.http2Session?.closed;
		}
		close() {
			this.http2Session?.close();
		}
	};
	exports.Http2SessionHandler = Http2SessionHandler;
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/user-import-builder.js
/*! firebase-admin v14.2.0 */
var require_user_import_builder = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* Copyright 2018 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.UserImportBuilder = void 0;
	exports.convertMultiFactorInfoToServerFormat = convertMultiFactorInfoToServerFormat;
	var deep_copy_1 = require_deep_copy();
	var utils = require_utils$2();
	var validator = require_validator();
	var error_1 = require_error$1();
	/**
	* Converts a client format second factor object to server format.
	* @param multiFactorInfo - The client format second factor.
	* @returns The corresponding AuthFactorInfo server request format.
	*/
	function convertMultiFactorInfoToServerFormat(multiFactorInfo) {
		let enrolledAt;
		if (typeof multiFactorInfo.enrollmentTime !== "undefined") if (validator.isUTCDateString(multiFactorInfo.enrollmentTime)) enrolledAt = new Date(multiFactorInfo.enrollmentTime).toISOString();
		else throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ENROLLMENT_TIME, `The second factor "enrollmentTime" for "${multiFactorInfo.uid}" must be a valid UTC date string.`);
		if (isPhoneFactor(multiFactorInfo)) {
			const authFactorInfo = {
				mfaEnrollmentId: multiFactorInfo.uid,
				displayName: multiFactorInfo.displayName,
				phoneInfo: multiFactorInfo.phoneNumber,
				enrolledAt
			};
			for (const objKey in authFactorInfo) if (typeof authFactorInfo[objKey] === "undefined") delete authFactorInfo[objKey];
			return authFactorInfo;
		} else throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.UNSUPPORTED_SECOND_FACTOR, `Unsupported second factor "${JSON.stringify(multiFactorInfo)}" provided.`);
	}
	function isPhoneFactor(multiFactorInfo) {
		return multiFactorInfo.factorId === "phone";
	}
	/**
	* @param {any} obj The object to check for number field within.
	* @param {string} key The entry key.
	* @returns {number} The corresponding number if available. Otherwise, NaN.
	*/
	function getNumberField(obj, key) {
		if (typeof obj[key] !== "undefined" && obj[key] !== null) return parseInt(obj[key].toString(), 10);
		return NaN;
	}
	/**
	* Converts a UserImportRecord to a UploadAccountUser object. Throws an error when invalid
	* fields are provided.
	* @param {UserImportRecord} user The UserImportRecord to conver to UploadAccountUser.
	* @param {ValidatorFunction=} userValidator The user validator function.
	* @returns {UploadAccountUser} The corresponding UploadAccountUser to return.
	*/
	function populateUploadAccountUser(user, userValidator) {
		const result = {
			localId: user.uid,
			email: user.email,
			emailVerified: user.emailVerified,
			displayName: user.displayName,
			disabled: user.disabled,
			photoUrl: user.photoURL,
			phoneNumber: user.phoneNumber,
			providerUserInfo: [],
			mfaInfo: [],
			tenantId: user.tenantId,
			customAttributes: user.customClaims && JSON.stringify(user.customClaims)
		};
		if (typeof user.passwordHash !== "undefined") {
			if (!validator.isBuffer(user.passwordHash)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PASSWORD_HASH);
			result.passwordHash = utils.toWebSafeBase64(user.passwordHash);
		}
		if (typeof user.passwordSalt !== "undefined") {
			if (!validator.isBuffer(user.passwordSalt)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PASSWORD_SALT);
			result.salt = utils.toWebSafeBase64(user.passwordSalt);
		}
		if (validator.isNonNullObject(user.metadata)) {
			if (validator.isNonEmptyString(user.metadata.creationTime)) result.createdAt = new Date(user.metadata.creationTime).getTime();
			if (validator.isNonEmptyString(user.metadata.lastSignInTime)) result.lastLoginAt = new Date(user.metadata.lastSignInTime).getTime();
		}
		if (validator.isArray(user.providerData)) user.providerData.forEach((providerData) => {
			result.providerUserInfo.push({
				providerId: providerData.providerId,
				rawId: providerData.uid,
				email: providerData.email,
				displayName: providerData.displayName,
				photoUrl: providerData.photoURL
			});
		});
		if (validator.isNonNullObject(user.multiFactor) && validator.isNonEmptyArray(user.multiFactor.enrolledFactors)) user.multiFactor.enrolledFactors.forEach((multiFactorInfo) => {
			result.mfaInfo.push(convertMultiFactorInfoToServerFormat(multiFactorInfo));
		});
		let key;
		for (key in result) if (typeof result[key] === "undefined") delete result[key];
		if (result.providerUserInfo.length === 0) delete result.providerUserInfo;
		if (result.mfaInfo.length === 0) delete result.mfaInfo;
		if (typeof userValidator === "function") userValidator(result);
		return result;
	}
	/**
	* Class that provides a helper for building/validating uploadAccount requests and
	* UserImportResult responses.
	*/
	var UserImportBuilder = class {
		/**
		* @param {UserImportRecord[]} users The list of user records to import.
		* @param {UserImportOptions=} options The import options which includes hashing
		*     algorithm details.
		* @param {ValidatorFunction=} userRequestValidator The user request validator function.
		* @constructor
		*/
		constructor(users, options, userRequestValidator) {
			this.requiresHashOptions = false;
			this.validatedUsers = [];
			this.userImportResultErrors = [];
			this.indexMap = {};
			this.validatedUsers = this.populateUsers(users, userRequestValidator);
			this.validatedOptions = this.populateOptions(options, this.requiresHashOptions);
		}
		/**
		* Returns the corresponding constructed uploadAccount request.
		* @returns {UploadAccountRequest} The constructed uploadAccount request.
		*/
		buildRequest() {
			const users = this.validatedUsers.map((user) => {
				return (0, deep_copy_1.deepCopy)(user);
			});
			return (0, deep_copy_1.deepExtend)({ users }, (0, deep_copy_1.deepCopy)(this.validatedOptions));
		}
		/**
		* Populates the UserImportResult using the client side detected errors and the server
		* side returned errors.
		* @returns {UserImportResult} The user import result based on the returned failed
		*     uploadAccount response.
		*/
		buildResponse(failedUploads) {
			const importResult = {
				successCount: this.validatedUsers.length,
				failureCount: this.userImportResultErrors.length,
				errors: (0, deep_copy_1.deepCopy)(this.userImportResultErrors)
			};
			importResult.failureCount += failedUploads.length;
			importResult.successCount -= failedUploads.length;
			failedUploads.forEach((failedUpload) => {
				importResult.errors.push({
					index: this.indexMap[failedUpload.index],
					error: new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_USER_IMPORT, failedUpload.message)
				});
			});
			importResult.errors.sort((a, b) => {
				return a.index - b.index;
			});
			return importResult;
		}
		/**
		* Validates and returns the hashing options of the uploadAccount request.
		* Throws an error whenever an invalid or missing options is detected.
		* @param {UserImportOptions} options The UserImportOptions.
		* @param {boolean} requiresHashOptions Whether to require hash options.
		* @returns {UploadAccountOptions} The populated UploadAccount options.
		*/
		populateOptions(options, requiresHashOptions) {
			let populatedOptions;
			if (!requiresHashOptions) return {};
			if (!validator.isNonNullObject(options)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"UserImportOptions\" are required when importing users with passwords.");
			if (!validator.isNonNullObject(options.hash)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.MISSING_HASH_ALGORITHM, "\"hash.algorithm\" is missing from the provided \"UserImportOptions\".");
			if (typeof options.hash.algorithm === "undefined" || !validator.isNonEmptyString(options.hash.algorithm)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HASH_ALGORITHM, "\"hash.algorithm\" must be a string matching the list of supported algorithms.");
			let rounds;
			switch (options.hash.algorithm) {
				case "HMAC_SHA512":
				case "HMAC_SHA256":
				case "HMAC_SHA1":
				case "HMAC_MD5":
					if (!validator.isBuffer(options.hash.key)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HASH_KEY, `A non-empty "hash.key" byte buffer must be provided for hash algorithm ${options.hash.algorithm}.`);
					populatedOptions = {
						hashAlgorithm: options.hash.algorithm,
						signerKey: utils.toWebSafeBase64(options.hash.key)
					};
					break;
				case "MD5":
				case "SHA1":
				case "SHA256":
				case "SHA512": {
					rounds = getNumberField(options.hash, "rounds");
					const minRounds = options.hash.algorithm === "MD5" ? 0 : 1;
					if (isNaN(rounds) || rounds < minRounds || rounds > 8192) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HASH_ROUNDS, `A valid "hash.rounds" number between ${minRounds} and 8192 must be provided for hash algorithm ${options.hash.algorithm}.`);
					populatedOptions = {
						hashAlgorithm: options.hash.algorithm,
						rounds
					};
					break;
				}
				case "PBKDF_SHA1":
				case "PBKDF2_SHA256":
					rounds = getNumberField(options.hash, "rounds");
					if (isNaN(rounds) || rounds < 0 || rounds > 12e4) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HASH_ROUNDS, `A valid "hash.rounds" number between 0 and 120000 must be provided for hash algorithm ${options.hash.algorithm}.`);
					populatedOptions = {
						hashAlgorithm: options.hash.algorithm,
						rounds
					};
					break;
				case "SCRYPT": {
					if (!validator.isBuffer(options.hash.key)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HASH_KEY, `A "hash.key" byte buffer must be provided for hash algorithm ${options.hash.algorithm}.`);
					rounds = getNumberField(options.hash, "rounds");
					if (isNaN(rounds) || rounds <= 0 || rounds > 8) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HASH_ROUNDS, `A valid "hash.rounds" number between 1 and 8 must be provided for hash algorithm ${options.hash.algorithm}.`);
					const memoryCost = getNumberField(options.hash, "memoryCost");
					if (isNaN(memoryCost) || memoryCost <= 0 || memoryCost > 14) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HASH_MEMORY_COST, `A valid "hash.memoryCost" number between 1 and 14 must be provided for hash algorithm ${options.hash.algorithm}.`);
					if (typeof options.hash.saltSeparator !== "undefined" && !validator.isBuffer(options.hash.saltSeparator)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HASH_SALT_SEPARATOR, "\"hash.saltSeparator\" must be a byte buffer.");
					populatedOptions = {
						hashAlgorithm: options.hash.algorithm,
						signerKey: utils.toWebSafeBase64(options.hash.key),
						rounds,
						memoryCost,
						saltSeparator: utils.toWebSafeBase64(options.hash.saltSeparator || Buffer.from(""))
					};
					break;
				}
				case "BCRYPT":
					populatedOptions = { hashAlgorithm: options.hash.algorithm };
					break;
				case "STANDARD_SCRYPT": {
					const cpuMemCost = getNumberField(options.hash, "memoryCost");
					if (isNaN(cpuMemCost)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HASH_MEMORY_COST, `A valid "hash.memoryCost" number must be provided for hash algorithm ${options.hash.algorithm}.`);
					const parallelization = getNumberField(options.hash, "parallelization");
					if (isNaN(parallelization)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HASH_PARALLELIZATION, `A valid "hash.parallelization" number must be provided for hash algorithm ${options.hash.algorithm}.`);
					const blockSize = getNumberField(options.hash, "blockSize");
					if (isNaN(blockSize)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HASH_BLOCK_SIZE, `A valid "hash.blockSize" number must be provided for hash algorithm ${options.hash.algorithm}.`);
					const dkLen = getNumberField(options.hash, "derivedKeyLength");
					if (isNaN(dkLen)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HASH_DERIVED_KEY_LENGTH, `A valid "hash.derivedKeyLength" number must be provided for hash algorithm ${options.hash.algorithm}.`);
					populatedOptions = {
						hashAlgorithm: options.hash.algorithm,
						cpuMemCost,
						parallelization,
						blockSize,
						dkLen
					};
					break;
				}
				default: throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HASH_ALGORITHM, `Unsupported hash algorithm provider "${options.hash.algorithm}".`);
			}
			return populatedOptions;
		}
		/**
		* Validates and returns the users list of the uploadAccount request.
		* Whenever a user with an error is detected, the error is cached and will later be
		* merged into the user import result. This allows the processing of valid users without
		* failing early on the first error detected.
		* @param {UserImportRecord[]} users The UserImportRecords to convert to UnploadAccountUser
		*     objects.
		* @param {ValidatorFunction=} userValidator The user validator function.
		* @returns {UploadAccountUser[]} The populated uploadAccount users.
		*/
		populateUsers(users, userValidator) {
			const populatedUsers = [];
			users.forEach((user, index) => {
				try {
					const result = populateUploadAccountUser(user, userValidator);
					if (typeof result.passwordHash !== "undefined") this.requiresHashOptions = true;
					populatedUsers.push(result);
					this.indexMap[populatedUsers.length - 1] = index;
				} catch (error) {
					this.userImportResultErrors.push({
						index,
						error
					});
				}
			});
			return populatedUsers;
		}
	};
	exports.UserImportBuilder = UserImportBuilder;
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/action-code-settings-builder.js
/*! firebase-admin v14.2.0 */
var require_action_code_settings_builder = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* Copyright 2018 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.ActionCodeSettingsBuilder = void 0;
	var validator = require_validator();
	var error_1 = require_error$1();
	/**
	* Defines the ActionCodeSettings builder class used to convert the
	* ActionCodeSettings object to its corresponding server request.
	*
	* @internal
	*/
	var ActionCodeSettingsBuilder = class {
		/**
		* ActionCodeSettingsBuilder constructor.
		*
		* @param {ActionCodeSettings} actionCodeSettings The ActionCodeSettings
		*     object used to initiliaze this server request builder.
		* @constructor
		*/
		constructor(actionCodeSettings) {
			if (!validator.isNonNullObject(actionCodeSettings)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"ActionCodeSettings\" must be a non-null object.");
			if (typeof actionCodeSettings.url === "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.MISSING_CONTINUE_URI);
			else if (!validator.isURL(actionCodeSettings.url)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONTINUE_URI);
			this.continueUrl = actionCodeSettings.url;
			if (typeof actionCodeSettings.handleCodeInApp !== "undefined" && !validator.isBoolean(actionCodeSettings.handleCodeInApp)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"ActionCodeSettings.handleCodeInApp\" must be a boolean.");
			this.canHandleCodeInApp = actionCodeSettings.handleCodeInApp || false;
			if (typeof actionCodeSettings.dynamicLinkDomain !== "undefined" && !validator.isNonEmptyString(actionCodeSettings.dynamicLinkDomain)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_DYNAMIC_LINK_DOMAIN);
			this.dynamicLinkDomain = actionCodeSettings.dynamicLinkDomain;
			if (typeof actionCodeSettings.linkDomain !== "undefined" && !validator.isNonEmptyString(actionCodeSettings.linkDomain)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_HOSTING_LINK_DOMAIN);
			this.linkDomain = actionCodeSettings.linkDomain;
			if (typeof actionCodeSettings.iOS !== "undefined") {
				if (!validator.isNonNullObject(actionCodeSettings.iOS)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"ActionCodeSettings.iOS\" must be a valid non-null object.");
				else if (typeof actionCodeSettings.iOS.bundleId === "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.MISSING_IOS_BUNDLE_ID);
				else if (!validator.isNonEmptyString(actionCodeSettings.iOS.bundleId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"ActionCodeSettings.iOS.bundleId\" must be a valid non-empty string.");
				this.ibi = actionCodeSettings.iOS.bundleId;
			}
			if (typeof actionCodeSettings.android !== "undefined") {
				if (!validator.isNonNullObject(actionCodeSettings.android)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"ActionCodeSettings.android\" must be a valid non-null object.");
				else if (typeof actionCodeSettings.android.packageName === "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.MISSING_ANDROID_PACKAGE_NAME);
				else if (!validator.isNonEmptyString(actionCodeSettings.android.packageName)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"ActionCodeSettings.android.packageName\" must be a valid non-empty string.");
				else if (typeof actionCodeSettings.android.minimumVersion !== "undefined" && !validator.isNonEmptyString(actionCodeSettings.android.minimumVersion)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"ActionCodeSettings.android.minimumVersion\" must be a valid non-empty string.");
				else if (typeof actionCodeSettings.android.installApp !== "undefined" && !validator.isBoolean(actionCodeSettings.android.installApp)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"ActionCodeSettings.android.installApp\" must be a valid boolean.");
				this.apn = actionCodeSettings.android.packageName;
				this.amv = actionCodeSettings.android.minimumVersion;
				this.installApp = actionCodeSettings.android.installApp || false;
			}
		}
		/**
		* Returns the corresponding constructed server request corresponding to the
		* current ActionCodeSettings.
		*
		* @returns The constructed EmailActionCodeRequest request.
		*/
		buildRequest() {
			const request = {
				continueUrl: this.continueUrl,
				canHandleCodeInApp: this.canHandleCodeInApp,
				dynamicLinkDomain: this.dynamicLinkDomain,
				linkDomain: this.linkDomain,
				androidPackageName: this.apn,
				androidMinimumVersion: this.amv,
				androidInstallApp: this.installApp,
				iOSBundleId: this.ibi
			};
			for (const key in request) if (Object.prototype.hasOwnProperty.call(request, key)) {
				if (typeof request[key] === "undefined" || request[key] === null) delete request[key];
			}
			return request;
		}
	};
	exports.ActionCodeSettingsBuilder = ActionCodeSettingsBuilder;
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/auth-config.js
/*! firebase-admin v14.2.0 */
var require_auth_config = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* Copyright 2018 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.EmailPrivacyAuthConfig = exports.PasswordPolicyAuthConfig = exports.MobileLinksAuthConfig = exports.RecaptchaAuthConfig = exports.SmsRegionsAuthConfig = exports.OIDCConfig = exports.SAMLConfig = exports.EmailSignInConfig = exports.MultiFactorAuthConfig = exports.MAXIMUM_TEST_PHONE_NUMBERS = void 0;
	exports.validateTestPhoneNumbers = validateTestPhoneNumbers;
	var validator = require_validator();
	var deep_copy_1 = require_deep_copy();
	var error_1 = require_error$1();
	/** A maximum of 10 test phone number / code pairs can be configured. */
	exports.MAXIMUM_TEST_PHONE_NUMBERS = 10;
	/** Client Auth factor type to server auth factor type mapping. */
	var AUTH_FACTOR_CLIENT_TO_SERVER_TYPE = { phone: "PHONE_SMS" };
	/** Server Auth factor type to client auth factor type mapping. */
	var AUTH_FACTOR_SERVER_TO_CLIENT_TYPE = Object.keys(AUTH_FACTOR_CLIENT_TO_SERVER_TYPE).reduce((res, key) => {
		res[AUTH_FACTOR_CLIENT_TO_SERVER_TYPE[key]] = key;
		return res;
	}, {});
	exports.MultiFactorAuthConfig = class MultiFactorAuthConfig {
		/**
		* Static method to convert a client side request to a MultiFactorAuthServerConfig.
		* Throws an error if validation fails.
		*
		* @param options - The options object to convert to a server request.
		* @returns The resulting server request.
		* @internal
		*/
		static buildServerRequest(options) {
			const request = {};
			MultiFactorAuthConfig.validate(options);
			if (Object.prototype.hasOwnProperty.call(options, "state")) request.state = options.state;
			if (Object.prototype.hasOwnProperty.call(options, "factorIds")) {
				(options.factorIds || []).forEach((factorId) => {
					if (typeof request.enabledProviders === "undefined") request.enabledProviders = [];
					request.enabledProviders.push(AUTH_FACTOR_CLIENT_TO_SERVER_TYPE[factorId]);
				});
				if (options.factorIds && options.factorIds.length === 0) request.enabledProviders = [];
			}
			if (Object.prototype.hasOwnProperty.call(options, "providerConfigs")) request.providerConfigs = options.providerConfigs;
			return request;
		}
		/**
		* Validates the MultiFactorConfig options object. Throws an error on failure.
		*
		* @param options - The options object to validate.
		*/
		static validate(options) {
			const validKeys = {
				state: true,
				factorIds: true,
				providerConfigs: true
			};
			if (!validator.isNonNullObject(options)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"MultiFactorConfig\" must be a non-null object.");
			for (const key in options) if (!(key in validKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid MultiFactorConfig parameter.`);
			if (typeof options.state !== "undefined" && options.state !== "ENABLED" && options.state !== "DISABLED") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"MultiFactorConfig.state\" must be either \"ENABLED\" or \"DISABLED\".");
			if (typeof options.factorIds !== "undefined") {
				if (!validator.isArray(options.factorIds)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"MultiFactorConfig.factorIds\" must be an array of valid \"AuthFactorTypes\".");
				options.factorIds.forEach((factorId) => {
					if (typeof AUTH_FACTOR_CLIENT_TO_SERVER_TYPE[factorId] === "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${factorId}" is not a valid "AuthFactorType".`);
				});
			}
			if (typeof options.providerConfigs !== "undefined") {
				if (!validator.isArray(options.providerConfigs)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"MultiFactorConfig.providerConfigs\" must be an array of valid \"MultiFactorProviderConfig.\"");
				options.providerConfigs.forEach((multiFactorProviderConfig) => {
					if (typeof multiFactorProviderConfig === "undefined" || !validator.isObject(multiFactorProviderConfig)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${multiFactorProviderConfig}" is not a valid "MultiFactorProviderConfig" type.`);
					const validProviderConfigKeys = {
						state: true,
						totpProviderConfig: true
					};
					for (const key in multiFactorProviderConfig) if (!(key in validProviderConfigKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid ProviderConfig parameter.`);
					if (typeof multiFactorProviderConfig.state === "undefined" || multiFactorProviderConfig.state !== "ENABLED" && multiFactorProviderConfig.state !== "DISABLED") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"MultiFactorConfig.providerConfigs.state\" must be either \"ENABLED\" or \"DISABLED\".");
					if (typeof multiFactorProviderConfig.totpProviderConfig === "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"MultiFactorConfig.providerConfigs.totpProviderConfig\" must be defined.");
					const validTotpProviderConfigKeys = { adjacentIntervals: true };
					for (const key in multiFactorProviderConfig.totpProviderConfig) if (!(key in validTotpProviderConfigKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid TotpProviderConfig parameter.`);
					const adjIntervals = multiFactorProviderConfig.totpProviderConfig.adjacentIntervals;
					if (typeof adjIntervals !== "undefined" && (!Number.isInteger(adjIntervals) || adjIntervals < 0 || adjIntervals > 10)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"MultiFactorConfig.providerConfigs.totpProviderConfig.adjacentIntervals\" must be a valid number between 0 and 10 (both inclusive).");
				});
			}
		}
		/**
		* The MultiFactorAuthConfig constructor.
		*
		* @param response - The server side response used to initialize the
		*     MultiFactorAuthConfig object.
		* @constructor
		* @internal
		*/
		constructor(response) {
			if (typeof response.state === "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Invalid multi-factor configuration response");
			this.state = response.state;
			this.factorIds = [];
			(response.enabledProviders || []).forEach((enabledProvider) => {
				if (typeof AUTH_FACTOR_SERVER_TO_CLIENT_TYPE[enabledProvider] !== "undefined") this.factorIds.push(AUTH_FACTOR_SERVER_TO_CLIENT_TYPE[enabledProvider]);
			});
			this.providerConfigs = [];
			(response.providerConfigs || []).forEach((providerConfig) => {
				if (typeof providerConfig !== "undefined") {
					if (typeof providerConfig.state === "undefined" || typeof providerConfig.totpProviderConfig === "undefined" || typeof providerConfig.totpProviderConfig.adjacentIntervals !== "undefined" && typeof providerConfig.totpProviderConfig.adjacentIntervals !== "number") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Invalid multi-factor configuration response");
					this.providerConfigs.push(providerConfig);
				}
			});
		}
		/** Converts MultiFactorConfig to JSON object
		* @returns The plain object representation of the multi-factor config instance. */
		toJSON() {
			return {
				state: this.state,
				factorIds: this.factorIds,
				providerConfigs: this.providerConfigs
			};
		}
	};
	/**
	* Validates the provided map of test phone number / code pairs.
	* @param testPhoneNumbers - The phone number / code pairs to validate.
	*/
	function validateTestPhoneNumbers(testPhoneNumbers) {
		if (!validator.isObject(testPhoneNumbers)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"testPhoneNumbers\" must be a map of phone number / code pairs.");
		if (Object.keys(testPhoneNumbers).length > exports.MAXIMUM_TEST_PHONE_NUMBERS) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.MAXIMUM_TEST_PHONE_NUMBER_EXCEEDED);
		for (const phoneNumber in testPhoneNumbers) {
			if (!validator.isPhoneNumber(phoneNumber)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_TESTING_PHONE_NUMBER, `"${phoneNumber}" is not a valid E.164 standard compliant phone number.`);
			if (!validator.isString(testPhoneNumbers[phoneNumber]) || !/^[\d]{6}$/.test(testPhoneNumbers[phoneNumber])) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_TESTING_PHONE_NUMBER, `"${testPhoneNumbers[phoneNumber]}" is not a valid 6 digit code string.`);
		}
	}
	exports.EmailSignInConfig = class EmailSignInConfig {
		/**
		* Static method to convert a client side request to a EmailSignInConfigServerRequest.
		* Throws an error if validation fails.
		*
		* @param options - The options object to convert to a server request.
		* @returns The resulting server request.
		* @internal
		*/
		static buildServerRequest(options) {
			const request = {};
			EmailSignInConfig.validate(options);
			if (Object.prototype.hasOwnProperty.call(options, "enabled")) request.allowPasswordSignup = options.enabled;
			if (Object.prototype.hasOwnProperty.call(options, "passwordRequired")) request.enableEmailLinkSignin = !options.passwordRequired;
			return request;
		}
		/**
		* Validates the EmailSignInConfig options object. Throws an error on failure.
		*
		* @param options - The options object to validate.
		*/
		static validate(options) {
			const validKeys = {
				enabled: true,
				passwordRequired: true
			};
			if (!validator.isNonNullObject(options)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"EmailSignInConfig\" must be a non-null object.");
			for (const key in options) if (!(key in validKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `"${key}" is not a valid EmailSignInConfig parameter.`);
			if (typeof options.enabled !== "undefined" && !validator.isBoolean(options.enabled)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"EmailSignInConfig.enabled\" must be a boolean.");
			if (typeof options.passwordRequired !== "undefined" && !validator.isBoolean(options.passwordRequired)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"EmailSignInConfig.passwordRequired\" must be a boolean.");
		}
		/**
		* The EmailSignInConfig constructor.
		*
		* @param response - The server side response used to initialize the
		*     EmailSignInConfig object.
		* @constructor
		*/
		constructor(response) {
			if (typeof response.allowPasswordSignup === "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Invalid email sign-in configuration response");
			this.enabled = response.allowPasswordSignup;
			this.passwordRequired = !response.enableEmailLinkSignin;
		}
		/** @returns The plain object representation of the email sign-in config. */
		toJSON() {
			return {
				enabled: this.enabled,
				passwordRequired: this.passwordRequired
			};
		}
	};
	exports.SAMLConfig = class SAMLConfig {
		/**
		* Converts a client side request to a SAMLConfigServerRequest which is the format
		* accepted by the backend server.
		* Throws an error if validation fails. If the request is not a SAMLConfig request,
		* returns null.
		*
		* @param options - The options object to convert to a server request.
		* @param ignoreMissingFields - Whether to ignore missing fields.
		* @returns The resulting server request or null if not valid.
		*/
		static buildServerRequest(options, ignoreMissingFields = false) {
			if (!(validator.isNonNullObject(options) && (options.providerId || ignoreMissingFields))) return null;
			const request = {};
			SAMLConfig.validate(options, ignoreMissingFields);
			request.enabled = options.enabled;
			request.displayName = options.displayName;
			if (options.idpEntityId || options.ssoURL || options.x509Certificates) {
				request.idpConfig = {
					idpEntityId: options.idpEntityId,
					ssoUrl: options.ssoURL,
					signRequest: options.enableRequestSigning,
					idpCertificates: typeof options.x509Certificates === "undefined" ? void 0 : []
				};
				if (options.x509Certificates) for (const cert of options.x509Certificates || []) request.idpConfig.idpCertificates.push({ x509Certificate: cert });
			}
			if (options.callbackURL || options.rpEntityId) request.spConfig = {
				spEntityId: options.rpEntityId,
				callbackUri: options.callbackURL
			};
			return request;
		}
		/**
		* Returns the provider ID corresponding to the resource name if available.
		*
		* @param resourceName - The server side resource name.
		* @returns The provider ID corresponding to the resource, null otherwise.
		*/
		static getProviderIdFromResourceName(resourceName) {
			const matchProviderRes = resourceName.match(/\/inboundSamlConfigs\/(saml\..*)$/);
			if (!matchProviderRes || matchProviderRes.length < 2) return null;
			return matchProviderRes[1];
		}
		/**
		* @param providerId - The provider ID to check.
		* @returns Whether the provider ID corresponds to a SAML provider.
		*/
		static isProviderId(providerId) {
			return validator.isNonEmptyString(providerId) && providerId.indexOf("saml.") === 0;
		}
		/**
		* Validates the SAMLConfig options object. Throws an error on failure.
		*
		* @param options - The options object to validate.
		* @param ignoreMissingFields - Whether to ignore missing fields.
		*/
		static validate(options, ignoreMissingFields = false) {
			const validKeys = {
				enabled: true,
				displayName: true,
				providerId: true,
				idpEntityId: true,
				ssoURL: true,
				x509Certificates: true,
				rpEntityId: true,
				callbackURL: true,
				enableRequestSigning: true
			};
			if (!validator.isNonNullObject(options)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"SAMLAuthProviderConfig\" must be a valid non-null object.");
			for (const key in options) if (!(key in validKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid SAML config parameter.`);
			if (validator.isNonEmptyString(options.providerId)) {
				if (options.providerId.indexOf("saml.") !== 0) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID, "\"SAMLAuthProviderConfig.providerId\" must be a valid non-empty string prefixed with \"saml.\".");
			} else if (!ignoreMissingFields) throw new error_1.FirebaseAuthError(!options.providerId ? error_1.authClientErrorCode.MISSING_PROVIDER_ID : error_1.authClientErrorCode.INVALID_PROVIDER_ID, "\"SAMLAuthProviderConfig.providerId\" must be a valid non-empty string prefixed with \"saml.\".");
			if (!(ignoreMissingFields && typeof options.idpEntityId === "undefined") && !validator.isNonEmptyString(options.idpEntityId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"SAMLAuthProviderConfig.idpEntityId\" must be a valid non-empty string.");
			if (!(ignoreMissingFields && typeof options.ssoURL === "undefined") && !validator.isURL(options.ssoURL)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"SAMLAuthProviderConfig.ssoURL\" must be a valid URL string.");
			if (!(ignoreMissingFields && typeof options.rpEntityId === "undefined") && !validator.isNonEmptyString(options.rpEntityId)) throw new error_1.FirebaseAuthError(!options.rpEntityId ? error_1.authClientErrorCode.MISSING_SAML_RELYING_PARTY_CONFIG : error_1.authClientErrorCode.INVALID_CONFIG, "\"SAMLAuthProviderConfig.rpEntityId\" must be a valid non-empty string.");
			if (!(ignoreMissingFields && typeof options.callbackURL === "undefined") && !validator.isURL(options.callbackURL)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"SAMLAuthProviderConfig.callbackURL\" must be a valid URL string.");
			if (!(ignoreMissingFields && typeof options.x509Certificates === "undefined") && !validator.isArray(options.x509Certificates)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"SAMLAuthProviderConfig.x509Certificates\" must be a valid array of X509 certificate strings.");
			(options.x509Certificates || []).forEach((cert) => {
				if (!validator.isNonEmptyString(cert)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"SAMLAuthProviderConfig.x509Certificates\" must be a valid array of X509 certificate strings.");
			});
			if (typeof options.enableRequestSigning !== "undefined" && !validator.isBoolean(options.enableRequestSigning)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"SAMLAuthProviderConfig.enableRequestSigning\" must be a boolean.");
			if (typeof options.enabled !== "undefined" && !validator.isBoolean(options.enabled)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"SAMLAuthProviderConfig.enabled\" must be a boolean.");
			if (typeof options.displayName !== "undefined" && !validator.isString(options.displayName)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"SAMLAuthProviderConfig.displayName\" must be a valid string.");
		}
		/**
		* The SAMLConfig constructor.
		*
		* @param response - The server side response used to initialize the SAMLConfig object.
		* @constructor
		*/
		constructor(response) {
			if (!response || !response.idpConfig || !response.idpConfig.idpEntityId || !response.idpConfig.ssoUrl || !response.spConfig || !response.spConfig.spEntityId || !response.name || !(validator.isString(response.name) && SAMLConfig.getProviderIdFromResourceName(response.name))) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Invalid SAML configuration response");
			const providerId = SAMLConfig.getProviderIdFromResourceName(response.name);
			if (!providerId) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Invalid SAML configuration response");
			this.providerId = providerId;
			this.rpEntityId = response.spConfig.spEntityId;
			this.callbackURL = response.spConfig.callbackUri;
			this.idpEntityId = response.idpConfig.idpEntityId;
			this.ssoURL = response.idpConfig.ssoUrl;
			this.enableRequestSigning = !!response.idpConfig.signRequest;
			const x509Certificates = [];
			for (const cert of response.idpConfig.idpCertificates || []) if (cert.x509Certificate) x509Certificates.push(cert.x509Certificate);
			this.x509Certificates = x509Certificates;
			this.enabled = !!response.enabled;
			this.displayName = response.displayName;
		}
		/** @returns The plain object representation of the SAMLConfig. */
		toJSON() {
			return {
				enabled: this.enabled,
				displayName: this.displayName,
				providerId: this.providerId,
				idpEntityId: this.idpEntityId,
				ssoURL: this.ssoURL,
				x509Certificates: (0, deep_copy_1.deepCopy)(this.x509Certificates),
				rpEntityId: this.rpEntityId,
				callbackURL: this.callbackURL,
				enableRequestSigning: this.enableRequestSigning
			};
		}
	};
	exports.OIDCConfig = class OIDCConfig {
		/**
		* Converts a client side request to a OIDCConfigServerRequest which is the format
		* accepted by the backend server.
		* Throws an error if validation fails. If the request is not a OIDCConfig request,
		* returns null.
		*
		* @param options - The options object to convert to a server request.
		* @param ignoreMissingFields - Whether to ignore missing fields.
		* @returns The resulting server request or null if not valid.
		*/
		static buildServerRequest(options, ignoreMissingFields = false) {
			if (!(validator.isNonNullObject(options) && (options.providerId || ignoreMissingFields))) return null;
			const request = {};
			OIDCConfig.validate(options, ignoreMissingFields);
			request.enabled = options.enabled;
			request.displayName = options.displayName;
			request.issuer = options.issuer;
			request.clientId = options.clientId;
			if (typeof options.clientSecret !== "undefined") request.clientSecret = options.clientSecret;
			if (typeof options.responseType !== "undefined") request.responseType = options.responseType;
			return request;
		}
		/**
		* Returns the provider ID corresponding to the resource name if available.
		*
		* @param resourceName - The server side resource name
		* @returns The provider ID corresponding to the resource, null otherwise.
		*/
		static getProviderIdFromResourceName(resourceName) {
			const matchProviderRes = resourceName.match(/\/oauthIdpConfigs\/(oidc\..*)$/);
			if (!matchProviderRes || matchProviderRes.length < 2) return null;
			return matchProviderRes[1];
		}
		/**
		* @param providerId - The provider ID to check.
		* @returns Whether the provider ID corresponds to an OIDC provider.
		*/
		static isProviderId(providerId) {
			return validator.isNonEmptyString(providerId) && providerId.indexOf("oidc.") === 0;
		}
		/**
		* Validates the OIDCConfig options object. Throws an error on failure.
		*
		* @param options - The options object to validate.
		* @param ignoreMissingFields - Whether to ignore missing fields.
		*/
		static validate(options, ignoreMissingFields = false) {
			const validKeys = {
				enabled: true,
				displayName: true,
				providerId: true,
				clientId: true,
				issuer: true,
				clientSecret: true,
				responseType: true
			};
			const validResponseTypes = {
				idToken: true,
				code: true
			};
			if (!validator.isNonNullObject(options)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"OIDCAuthProviderConfig\" must be a valid non-null object.");
			for (const key in options) if (!(key in validKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid OIDC config parameter.`);
			if (validator.isNonEmptyString(options.providerId)) {
				if (options.providerId.indexOf("oidc.") !== 0) throw new error_1.FirebaseAuthError(!options.providerId ? error_1.authClientErrorCode.MISSING_PROVIDER_ID : error_1.authClientErrorCode.INVALID_PROVIDER_ID, "\"OIDCAuthProviderConfig.providerId\" must be a valid non-empty string prefixed with \"oidc.\".");
			} else if (!ignoreMissingFields) throw new error_1.FirebaseAuthError(!options.providerId ? error_1.authClientErrorCode.MISSING_PROVIDER_ID : error_1.authClientErrorCode.INVALID_PROVIDER_ID, "\"OIDCAuthProviderConfig.providerId\" must be a valid non-empty string prefixed with \"oidc.\".");
			if (!(ignoreMissingFields && typeof options.clientId === "undefined") && !validator.isNonEmptyString(options.clientId)) throw new error_1.FirebaseAuthError(!options.clientId ? error_1.authClientErrorCode.MISSING_OAUTH_CLIENT_ID : error_1.authClientErrorCode.INVALID_OAUTH_CLIENT_ID, "\"OIDCAuthProviderConfig.clientId\" must be a valid non-empty string.");
			if (!(ignoreMissingFields && typeof options.issuer === "undefined") && !validator.isURL(options.issuer)) throw new error_1.FirebaseAuthError(!options.issuer ? error_1.authClientErrorCode.MISSING_ISSUER : error_1.authClientErrorCode.INVALID_CONFIG, "\"OIDCAuthProviderConfig.issuer\" must be a valid URL string.");
			if (typeof options.enabled !== "undefined" && !validator.isBoolean(options.enabled)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"OIDCAuthProviderConfig.enabled\" must be a boolean.");
			if (typeof options.displayName !== "undefined" && !validator.isString(options.displayName)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"OIDCAuthProviderConfig.displayName\" must be a valid string.");
			if (typeof options.clientSecret !== "undefined" && !validator.isNonEmptyString(options.clientSecret)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"OIDCAuthProviderConfig.clientSecret\" must be a valid string.");
			if (validator.isNonNullObject(options.responseType) && typeof options.responseType !== "undefined") {
				Object.keys(options.responseType).forEach((key) => {
					if (!(key in validResponseTypes)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid OAuthResponseType parameter.`);
				});
				const idToken = options.responseType.idToken;
				if (typeof idToken !== "undefined" && !validator.isBoolean(idToken)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"OIDCAuthProviderConfig.responseType.idToken\" must be a boolean.");
				const code = options.responseType.code;
				if (typeof code !== "undefined") {
					if (!validator.isBoolean(code)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"OIDCAuthProviderConfig.responseType.code\" must be a boolean.");
					if (code && typeof options.clientSecret === "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.MISSING_OAUTH_CLIENT_SECRET, "The OAuth configuration client secret is required to enable OIDC code flow.");
				}
				const allKeys = Object.keys(options.responseType).length;
				const enabledCount = Object.values(options.responseType).filter(Boolean).length;
				if (allKeys > 1 && enabledCount !== 1) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_OAUTH_RESPONSETYPE, "Only exactly one OAuth responseType should be set to true.");
			}
		}
		/**
		* The OIDCConfig constructor.
		*
		* @param response - The server side response used to initialize the OIDCConfig object.
		* @constructor
		*/
		constructor(response) {
			if (!response || !response.issuer || !response.clientId || !response.name || !(validator.isString(response.name) && OIDCConfig.getProviderIdFromResourceName(response.name))) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Invalid OIDC configuration response");
			const providerId = OIDCConfig.getProviderIdFromResourceName(response.name);
			if (!providerId) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Invalid SAML configuration response");
			this.providerId = providerId;
			this.clientId = response.clientId;
			this.issuer = response.issuer;
			this.enabled = !!response.enabled;
			this.displayName = response.displayName;
			if (typeof response.clientSecret !== "undefined") this.clientSecret = response.clientSecret;
			if (typeof response.responseType !== "undefined") this.responseType = response.responseType;
		}
		/** @returns The plain object representation of the OIDCConfig. */
		toJSON() {
			return {
				enabled: this.enabled,
				displayName: this.displayName,
				providerId: this.providerId,
				issuer: this.issuer,
				clientId: this.clientId,
				clientSecret: (0, deep_copy_1.deepCopy)(this.clientSecret),
				responseType: (0, deep_copy_1.deepCopy)(this.responseType)
			};
		}
	};
	/**
	* Defines the SMSRegionConfig class used for validation.
	*
	* @internal
	*/
	var SmsRegionsAuthConfig = class {
		static validate(options) {
			if (!validator.isNonNullObject(options)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"SmsRegionConfig\" must be a non-null object.");
			const validKeys = {
				allowlistOnly: true,
				allowByDefault: true
			};
			for (const key in options) if (!(key in validKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid SmsRegionConfig parameter.`);
			if (typeof options.allowByDefault !== "undefined" && typeof options.allowlistOnly !== "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "SmsRegionConfig cannot have both \"allowByDefault\" and \"allowlistOnly\" parameters.");
			if (typeof options.allowByDefault !== "undefined") {
				const allowByDefaultValidKeys = { disallowedRegions: true };
				for (const key in options.allowByDefault) if (!(key in allowByDefaultValidKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid SmsRegionConfig.allowByDefault parameter.`);
				if (typeof options.allowByDefault.disallowedRegions !== "undefined" && !validator.isArray(options.allowByDefault.disallowedRegions)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"SmsRegionConfig.allowByDefault.disallowedRegions\" must be a valid string array.");
			}
			if (typeof options.allowlistOnly !== "undefined") {
				const allowListOnlyValidKeys = { allowedRegions: true };
				for (const key in options.allowlistOnly) if (!(key in allowListOnlyValidKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid SmsRegionConfig.allowlistOnly parameter.`);
				if (typeof options.allowlistOnly.allowedRegions !== "undefined" && !validator.isArray(options.allowlistOnly.allowedRegions)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"SmsRegionConfig.allowlistOnly.allowedRegions\" must be a valid string array.");
			}
		}
	};
	exports.SmsRegionsAuthConfig = SmsRegionsAuthConfig;
	exports.RecaptchaAuthConfig = class RecaptchaAuthConfig {
		/**
		* The RecaptchaAuthConfig constructor.
		*
		* @param response - The server side response used to initialize the
		*     RecaptchaAuthConfig object.
		* @constructor
		* @internal
		*/
		constructor(response) {
			const filteredResponse = Object.fromEntries(Object.entries(response).filter(([, value]) => value !== void 0));
			if (filteredResponse.tollFraudManagedRules !== void 0) {
				this.smsTollFraudManagedRules = filteredResponse.tollFraudManagedRules;
				delete filteredResponse.tollFraudManagedRules;
			}
			Object.assign(this, filteredResponse);
		}
		/**
		* Builds a server request object from the client-side RecaptchaConfig.
		* Converts client-side fields to their server-side equivalents.
		*
		* @param options - The client-side RecaptchaConfig object.
		* @returns The server-side RecaptchaAuthServerConfig object.
		*/
		static buildServerRequest(options) {
			RecaptchaAuthConfig.validate(options);
			const request = {};
			if (typeof options.emailPasswordEnforcementState !== "undefined") request.emailPasswordEnforcementState = options.emailPasswordEnforcementState;
			if (typeof options.phoneEnforcementState !== "undefined") request.phoneEnforcementState = options.phoneEnforcementState;
			if (typeof options.managedRules !== "undefined") request.managedRules = options.managedRules;
			if (typeof options.recaptchaKeys !== "undefined") request.recaptchaKeys = options.recaptchaKeys;
			if (typeof options.useAccountDefender !== "undefined") request.useAccountDefender = options.useAccountDefender;
			if (typeof options.useSmsBotScore !== "undefined") request.useSmsBotScore = options.useSmsBotScore;
			if (typeof options.useSmsTollFraudProtection !== "undefined") request.useSmsTollFraudProtection = options.useSmsTollFraudProtection;
			if (typeof options.smsTollFraudManagedRules !== "undefined") request.tollFraudManagedRules = options.smsTollFraudManagedRules;
			return request;
		}
		/**
		* Validates the RecaptchaConfig options object. Throws an error on failure.
		* @param options - The options object to validate.
		*/
		static validate(options) {
			const validKeys = {
				emailPasswordEnforcementState: true,
				phoneEnforcementState: true,
				managedRules: true,
				recaptchaKeys: true,
				useAccountDefender: true,
				useSmsBotScore: true,
				useSmsTollFraudProtection: true,
				smsTollFraudManagedRules: true
			};
			if (!validator.isNonNullObject(options)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"RecaptchaConfig\" must be a non-null object.");
			for (const key in options) if (!(key in validKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid RecaptchaConfig parameter.`);
			if (typeof options.emailPasswordEnforcementState !== "undefined") {
				if (!validator.isNonEmptyString(options.emailPasswordEnforcementState)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"RecaptchaConfig.emailPasswordEnforcementState\" must be a valid non-empty string.");
				if (options.emailPasswordEnforcementState !== "OFF" && options.emailPasswordEnforcementState !== "AUDIT" && options.emailPasswordEnforcementState !== "ENFORCE") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"RecaptchaConfig.emailPasswordEnforcementState\" must be either \"OFF\", \"AUDIT\" or \"ENFORCE\".");
			}
			if (typeof options.phoneEnforcementState !== "undefined") {
				if (!validator.isNonEmptyString(options.phoneEnforcementState)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"RecaptchaConfig.phoneEnforcementState\" must be a valid non-empty string.");
				if (options.phoneEnforcementState !== "OFF" && options.phoneEnforcementState !== "AUDIT" && options.phoneEnforcementState !== "ENFORCE") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"RecaptchaConfig.phoneEnforcementState\" must be either \"OFF\", \"AUDIT\" or \"ENFORCE\".");
			}
			if (typeof options.managedRules !== "undefined") {
				if (!validator.isArray(options.managedRules)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"RecaptchaConfig.managedRules\" must be an array of valid \"RecaptchaManagedRule\".");
				options.managedRules.forEach((managedRule) => {
					RecaptchaAuthConfig.validateManagedRule(managedRule);
				});
			}
			if (typeof options.useAccountDefender !== "undefined") {
				if (!validator.isBoolean(options.useAccountDefender)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"RecaptchaConfig.useAccountDefender\" must be a boolean value\".");
			}
			if (typeof options.useSmsBotScore !== "undefined") {
				if (!validator.isBoolean(options.useSmsBotScore)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"RecaptchaConfig.useSmsBotScore\" must be a boolean value\".");
			}
			if (typeof options.useSmsTollFraudProtection !== "undefined") {
				if (!validator.isBoolean(options.useSmsTollFraudProtection)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"RecaptchaConfig.useSmsTollFraudProtection\" must be a boolean value\".");
			}
			if (typeof options.smsTollFraudManagedRules !== "undefined") {
				if (!validator.isArray(options.smsTollFraudManagedRules)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"RecaptchaConfig.smsTollFraudManagedRules\" must be an array of valid \"RecaptchaTollFraudManagedRule\".");
				options.smsTollFraudManagedRules.forEach((tollFraudManagedRule) => {
					RecaptchaAuthConfig.validateTollFraudManagedRule(tollFraudManagedRule);
				});
			}
		}
		/**
		* Validate each element in ManagedRule array
		* @param options - The options object to validate.
		*/
		static validateManagedRule(options) {
			const validKeys = {
				endScore: true,
				action: true
			};
			if (!validator.isNonNullObject(options)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"RecaptchaManagedRule\" must be a non-null object.");
			for (const key in options) if (!(key in validKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid RecaptchaManagedRule parameter.`);
			if (typeof options.action !== "undefined" && options.action !== "BLOCK") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"RecaptchaManagedRule.action\" must be \"BLOCK\".");
		}
		/**
		* Validate each element in TollFraudManagedRule array
		* @param options - The options object to validate.
		*/
		static validateTollFraudManagedRule(options) {
			const validKeys = {
				startScore: true,
				action: true
			};
			if (!validator.isNonNullObject(options)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"RecaptchaTollFraudManagedRule\" must be a non-null object.");
			for (const key in options) if (!(key in validKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid RecaptchaTollFraudManagedRule parameter.`);
			if (typeof options.action !== "undefined" && options.action !== "BLOCK") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"RecaptchaTollFraudManagedRule.action\" must be \"BLOCK\".");
		}
	};
	/**
	* Defines the MobileLinksAuthConfig class used for validation.
	*
	* @internal
	*/
	var MobileLinksAuthConfig = class {
		static validate(options) {
			if (!validator.isNonNullObject(options)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"MobileLinksConfig\" must be a non-null object.");
			const validKeys = { domain: true };
			for (const key in options) if (!(key in validKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid "MobileLinksConfig" parameter.`);
			if (typeof options.domain !== "undefined" && options.domain !== "HOSTING_DOMAIN" && options.domain !== "FIREBASE_DYNAMIC_LINK_DOMAIN") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"MobileLinksConfig.domain\" must be either \"HOSTING_DOMAIN\" or \"FIREBASE_DYNAMIC_LINK_DOMAIN\".");
		}
	};
	exports.MobileLinksAuthConfig = MobileLinksAuthConfig;
	exports.PasswordPolicyAuthConfig = class PasswordPolicyAuthConfig {
		/**
		* Static method to convert a client side request to a PasswordPolicyAuthServerConfig.
		* Throws an error if validation fails.
		*
		* @param options - The options object to convert to a server request.
		* @returns The resulting server request.
		* @internal
		*/
		static buildServerRequest(options) {
			const request = {};
			PasswordPolicyAuthConfig.validate(options);
			if (Object.prototype.hasOwnProperty.call(options, "enforcementState")) request.passwordPolicyEnforcementState = options.enforcementState;
			request.forceUpgradeOnSignin = false;
			if (Object.prototype.hasOwnProperty.call(options, "forceUpgradeOnSignin")) request.forceUpgradeOnSignin = options.forceUpgradeOnSignin;
			const constraintsRequest = {
				containsUppercaseCharacter: false,
				containsLowercaseCharacter: false,
				containsNonAlphanumericCharacter: false,
				containsNumericCharacter: false,
				minPasswordLength: 6,
				maxPasswordLength: 4096
			};
			request.passwordPolicyVersions = [];
			if (Object.prototype.hasOwnProperty.call(options, "constraints")) {
				if (options) {
					if (options.constraints?.requireUppercase !== void 0) constraintsRequest.containsUppercaseCharacter = options.constraints.requireUppercase;
					if (options.constraints?.requireLowercase !== void 0) constraintsRequest.containsLowercaseCharacter = options.constraints.requireLowercase;
					if (options.constraints?.requireNonAlphanumeric !== void 0) constraintsRequest.containsNonAlphanumericCharacter = options.constraints.requireNonAlphanumeric;
					if (options.constraints?.requireNumeric !== void 0) constraintsRequest.containsNumericCharacter = options.constraints.requireNumeric;
					if (options.constraints?.minLength !== void 0) constraintsRequest.minPasswordLength = options.constraints.minLength;
					if (options.constraints?.maxLength !== void 0) constraintsRequest.maxPasswordLength = options.constraints.maxLength;
				}
			}
			request.passwordPolicyVersions.push({ customStrengthOptions: constraintsRequest });
			return request;
		}
		/**
		* Validates the PasswordPolicyConfig options object. Throws an error on failure.
		*
		* @param options - The options object to validate.
		* @internal
		*/
		static validate(options) {
			const validKeys = {
				enforcementState: true,
				forceUpgradeOnSignin: true,
				constraints: true
			};
			if (!validator.isNonNullObject(options)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"PasswordPolicyConfig\" must be a non-null object.");
			for (const key in options) if (!(key in validKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid PasswordPolicyConfig parameter.`);
			if (typeof options.enforcementState === "undefined" || !(options.enforcementState === "ENFORCE" || options.enforcementState === "OFF")) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"PasswordPolicyConfig.enforcementState\" must be either \"ENFORCE\" or \"OFF\".");
			if (typeof options.forceUpgradeOnSignin !== "undefined") {
				if (!validator.isBoolean(options.forceUpgradeOnSignin)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"PasswordPolicyConfig.forceUpgradeOnSignin\" must be a boolean.");
			}
			if (typeof options.constraints !== "undefined") {
				if (options.enforcementState === "ENFORCE" && !validator.isNonNullObject(options.constraints)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"PasswordPolicyConfig.constraints\" must be a non-empty object.");
				const validCharKeys = {
					requireUppercase: true,
					requireLowercase: true,
					requireNumeric: true,
					requireNonAlphanumeric: true,
					minLength: true,
					maxLength: true
				};
				for (const key in options.constraints) if (!(key in validCharKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid PasswordPolicyConfig.constraints parameter.`);
				if (typeof options.constraints.requireUppercase !== "undefined" && !validator.isBoolean(options.constraints.requireUppercase)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"PasswordPolicyConfig.constraints.requireUppercase\" must be a boolean.");
				if (typeof options.constraints.requireLowercase !== "undefined" && !validator.isBoolean(options.constraints.requireLowercase)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"PasswordPolicyConfig.constraints.requireLowercase\" must be a boolean.");
				if (typeof options.constraints.requireNonAlphanumeric !== "undefined" && !validator.isBoolean(options.constraints.requireNonAlphanumeric)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"PasswordPolicyConfig.constraints.requireNonAlphanumeric\" must be a boolean.");
				if (typeof options.constraints.requireNumeric !== "undefined" && !validator.isBoolean(options.constraints.requireNumeric)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"PasswordPolicyConfig.constraints.requireNumeric\" must be a boolean.");
				if (typeof options.constraints.minLength === "undefined") options.constraints.minLength = 6;
				else if (!validator.isNumber(options.constraints.minLength)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"PasswordPolicyConfig.constraints.minLength\" must be a number.");
				else if (!(options.constraints.minLength >= 6 && options.constraints.minLength <= 30)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"PasswordPolicyConfig.constraints.minLength\" must be an integer between 6 and 30, inclusive.");
				if (typeof options.constraints.maxLength === "undefined") options.constraints.maxLength = 4096;
				else if (!validator.isNumber(options.constraints.maxLength)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"PasswordPolicyConfig.constraints.maxLength\" must be a number.");
				else if (!(options.constraints.maxLength >= options.constraints.minLength && options.constraints.maxLength <= 4096)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"PasswordPolicyConfig.constraints.maxLength\" must be greater than or equal to minLength and at max 4096.");
			} else if (options.enforcementState === "ENFORCE") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"PasswordPolicyConfig.constraints\" must be defined.");
		}
		/**
		* The PasswordPolicyAuthConfig constructor.
		*
		* @param response - The server side response used to initialize the
		*     PasswordPolicyAuthConfig object.
		* @constructor
		* @internal
		*/
		constructor(response) {
			if (typeof response.passwordPolicyEnforcementState === "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Invalid password policy configuration response");
			this.enforcementState = response.passwordPolicyEnforcementState;
			let constraintsResponse = {};
			if (typeof response.passwordPolicyVersions !== "undefined") (response.passwordPolicyVersions || []).forEach((policyVersion) => {
				constraintsResponse = {
					requireLowercase: policyVersion.customStrengthOptions?.containsLowercaseCharacter,
					requireUppercase: policyVersion.customStrengthOptions?.containsUppercaseCharacter,
					requireNonAlphanumeric: policyVersion.customStrengthOptions?.containsNonAlphanumericCharacter,
					requireNumeric: policyVersion.customStrengthOptions?.containsNumericCharacter,
					minLength: policyVersion.customStrengthOptions?.minPasswordLength,
					maxLength: policyVersion.customStrengthOptions?.maxPasswordLength
				};
			});
			this.constraints = constraintsResponse;
			this.forceUpgradeOnSignin = response.forceUpgradeOnSignin ? true : false;
		}
	};
	/**
	* Defines the EmailPrivacyAuthConfig class used for validation.
	*
	* @internal
	*/
	var EmailPrivacyAuthConfig = class {
		static validate(options) {
			if (!validator.isNonNullObject(options)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"EmailPrivacyConfig\" must be a non-null object.");
			const validKeys = { enableImprovedEmailPrivacy: true };
			for (const key in options) if (!(key in validKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, `"${key}" is not a valid "EmailPrivacyConfig" parameter.`);
			if (typeof options.enableImprovedEmailPrivacy !== "undefined" && !validator.isBoolean(options.enableImprovedEmailPrivacy)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "\"EmailPrivacyConfig.enableImprovedEmailPrivacy\" must be a valid boolean value.");
		}
	};
	exports.EmailPrivacyAuthConfig = EmailPrivacyAuthConfig;
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/tenant.js
/*! firebase-admin v14.2.0 */
var require_tenant = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* Copyright 2019 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.Tenant = void 0;
	var validator = require_validator();
	var deep_copy_1 = require_deep_copy();
	var error_1 = require_error$1();
	var auth_config_1 = require_auth_config();
	exports.Tenant = class Tenant {
		/**
		* Builds the corresponding server request for a TenantOptions object.
		*
		* @param tenantOptions - The properties to convert to a server request.
		* @param createRequest - Whether this is a create request.
		* @returns The equivalent server request.
		*
		* @internal
		*/
		static buildServerRequest(tenantOptions, createRequest) {
			Tenant.validate(tenantOptions, createRequest);
			let request = {};
			if (typeof tenantOptions.emailSignInConfig !== "undefined") request = auth_config_1.EmailSignInConfig.buildServerRequest(tenantOptions.emailSignInConfig);
			if (typeof tenantOptions.displayName !== "undefined") request.displayName = tenantOptions.displayName;
			if (typeof tenantOptions.anonymousSignInEnabled !== "undefined") request.enableAnonymousUser = tenantOptions.anonymousSignInEnabled;
			if (typeof tenantOptions.multiFactorConfig !== "undefined") request.mfaConfig = auth_config_1.MultiFactorAuthConfig.buildServerRequest(tenantOptions.multiFactorConfig);
			if (typeof tenantOptions.testPhoneNumbers !== "undefined") request.testPhoneNumbers = tenantOptions.testPhoneNumbers ?? {};
			if (typeof tenantOptions.smsRegionConfig !== "undefined") request.smsRegionConfig = tenantOptions.smsRegionConfig;
			if (typeof tenantOptions.recaptchaConfig !== "undefined") request.recaptchaConfig = auth_config_1.RecaptchaAuthConfig.buildServerRequest(tenantOptions.recaptchaConfig);
			if (typeof tenantOptions.passwordPolicyConfig !== "undefined") request.passwordPolicyConfig = auth_config_1.PasswordPolicyAuthConfig.buildServerRequest(tenantOptions.passwordPolicyConfig);
			if (typeof tenantOptions.emailPrivacyConfig !== "undefined") request.emailPrivacyConfig = tenantOptions.emailPrivacyConfig;
			return request;
		}
		/**
		* Returns the tenant ID corresponding to the resource name if available.
		*
		* @param resourceName - The server side resource name
		* @returns The tenant ID corresponding to the resource, null otherwise.
		*
		* @internal
		*/
		static getTenantIdFromResourceName(resourceName) {
			const matchTenantRes = resourceName.match(/\/tenants\/(.*)$/);
			if (!matchTenantRes || matchTenantRes.length < 2) return null;
			return matchTenantRes[1];
		}
		/**
		* Validates a tenant options object. Throws an error on failure.
		*
		* @param request - The tenant options object to validate.
		* @param createRequest - Whether this is a create request.
		*/
		static validate(request, createRequest) {
			const validKeys = {
				displayName: true,
				emailSignInConfig: true,
				anonymousSignInEnabled: true,
				multiFactorConfig: true,
				testPhoneNumbers: true,
				smsRegionConfig: true,
				recaptchaConfig: true,
				passwordPolicyConfig: true,
				emailPrivacyConfig: true
			};
			const label = createRequest ? "CreateTenantRequest" : "UpdateTenantRequest";
			if (!validator.isNonNullObject(request)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `"${label}" must be a valid non-null object.`);
			for (const key in request) if (!(key in validKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `"${key}" is not a valid ${label} parameter.`);
			if (typeof request.displayName !== "undefined" && !validator.isNonEmptyString(request.displayName)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `"${label}.displayName" must be a valid non-empty string.`);
			if (typeof request.emailSignInConfig !== "undefined") auth_config_1.EmailSignInConfig.buildServerRequest(request.emailSignInConfig);
			if (typeof request.testPhoneNumbers !== "undefined" && request.testPhoneNumbers !== null) (0, auth_config_1.validateTestPhoneNumbers)(request.testPhoneNumbers);
			else if (request.testPhoneNumbers === null && createRequest) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `"${label}.testPhoneNumbers" must be a non-null object.`);
			if (typeof request.multiFactorConfig !== "undefined") auth_config_1.MultiFactorAuthConfig.buildServerRequest(request.multiFactorConfig);
			if (typeof request.smsRegionConfig !== "undefined") auth_config_1.SmsRegionsAuthConfig.validate(request.smsRegionConfig);
			if (typeof request.recaptchaConfig !== "undefined") auth_config_1.RecaptchaAuthConfig.buildServerRequest(request.recaptchaConfig);
			if (typeof request.passwordPolicyConfig !== "undefined") auth_config_1.PasswordPolicyAuthConfig.buildServerRequest(request.passwordPolicyConfig);
			if (typeof request.emailPrivacyConfig !== "undefined") auth_config_1.EmailPrivacyAuthConfig.validate(request.emailPrivacyConfig);
		}
		/**
		* The Tenant object constructor.
		*
		* @param response - The server side response used to initialize the Tenant object.
		* @constructor
		* @internal
		*/
		constructor(response) {
			const tenantId = Tenant.getTenantIdFromResourceName(response.name);
			if (!tenantId) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Invalid tenant response");
			this.tenantId = tenantId;
			this.displayName = response.displayName;
			try {
				this.emailSignInConfig_ = new auth_config_1.EmailSignInConfig(response);
			} catch (e) {
				this.emailSignInConfig_ = new auth_config_1.EmailSignInConfig({ allowPasswordSignup: false });
			}
			this.anonymousSignInEnabled = !!response.enableAnonymousUser;
			if (typeof response.mfaConfig !== "undefined") this.multiFactorConfig_ = new auth_config_1.MultiFactorAuthConfig(response.mfaConfig);
			if (typeof response.testPhoneNumbers !== "undefined") this.testPhoneNumbers = (0, deep_copy_1.deepCopy)(response.testPhoneNumbers || {});
			if (typeof response.smsRegionConfig !== "undefined") this.smsRegionConfig = (0, deep_copy_1.deepCopy)(response.smsRegionConfig);
			if (typeof response.recaptchaConfig !== "undefined") this.recaptchaConfig_ = new auth_config_1.RecaptchaAuthConfig(response.recaptchaConfig);
			if (typeof response.passwordPolicyConfig !== "undefined") this.passwordPolicyConfig = new auth_config_1.PasswordPolicyAuthConfig(response.passwordPolicyConfig);
			if (typeof response.emailPrivacyConfig !== "undefined") this.emailPrivacyConfig = (0, deep_copy_1.deepCopy)(response.emailPrivacyConfig);
		}
		/**
		* The email sign in provider configuration.
		*/
		get emailSignInConfig() {
			return this.emailSignInConfig_;
		}
		/**
		* The multi-factor auth configuration on the current tenant.
		*/
		get multiFactorConfig() {
			return this.multiFactorConfig_;
		}
		/**
		* The recaptcha config auth configuration of the current tenant.
		*/
		get recaptchaConfig() {
			return this.recaptchaConfig_;
		}
		/**
		* Returns a JSON-serializable representation of this object.
		*
		* @returns A JSON-serializable representation of this object.
		*/
		toJSON() {
			const json = {
				tenantId: this.tenantId,
				displayName: this.displayName,
				emailSignInConfig: this.emailSignInConfig_?.toJSON(),
				multiFactorConfig: this.multiFactorConfig_?.toJSON(),
				anonymousSignInEnabled: this.anonymousSignInEnabled,
				testPhoneNumbers: this.testPhoneNumbers,
				smsRegionConfig: (0, deep_copy_1.deepCopy)(this.smsRegionConfig),
				recaptchaConfig: (0, deep_copy_1.deepCopy)(this.recaptchaConfig),
				passwordPolicyConfig: (0, deep_copy_1.deepCopy)(this.passwordPolicyConfig),
				emailPrivacyConfig: (0, deep_copy_1.deepCopy)(this.emailPrivacyConfig)
			};
			if (typeof json.multiFactorConfig === "undefined") delete json.multiFactorConfig;
			if (typeof json.testPhoneNumbers === "undefined") delete json.testPhoneNumbers;
			if (typeof json.smsRegionConfig === "undefined") delete json.smsRegionConfig;
			if (typeof json.recaptchaConfig === "undefined") delete json.recaptchaConfig;
			if (typeof json.passwordPolicyConfig === "undefined") delete json.passwordPolicyConfig;
			if (typeof json.emailPrivacyConfig === "undefined") delete json.emailPrivacyConfig;
			return json;
		}
	};
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/identifier.js
/*! firebase-admin v14.2.0 */
var require_identifier = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* Copyright 2020 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.isUidIdentifier = isUidIdentifier;
	exports.isEmailIdentifier = isEmailIdentifier;
	exports.isPhoneIdentifier = isPhoneIdentifier;
	exports.isProviderIdentifier = isProviderIdentifier;
	function isUidIdentifier(id) {
		return id.uid !== void 0;
	}
	function isEmailIdentifier(id) {
		return id.email !== void 0;
	}
	function isPhoneIdentifier(id) {
		return id.phoneNumber !== void 0;
	}
	function isProviderIdentifier(id) {
		const pid = id;
		return pid.providerId !== void 0 && pid.providerUid !== void 0;
	}
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/project-config.js
/*! firebase-admin v14.2.0 */
var require_project_config = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.ProjectConfig = void 0;
	/*!
	* Copyright 2022 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	var validator = require_validator();
	var error_1 = require_error$1();
	var auth_config_1 = require_auth_config();
	var deep_copy_1 = require_deep_copy();
	exports.ProjectConfig = class ProjectConfig {
		/**
		* The multi-factor auth configuration.
		*/
		get multiFactorConfig() {
			return this.multiFactorConfig_;
		}
		/**
		* The reCAPTCHA configuration.
		*/
		get recaptchaConfig() {
			return this.recaptchaConfig_;
		}
		/**
		* Validates a project config options object. Throws an error on failure.
		*
		* @param request - The project config options object to validate.
		*/
		static validate(request) {
			if (!validator.isNonNullObject(request)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"UpdateProjectConfigRequest\" must be a valid non-null object.");
			const validKeys = {
				smsRegionConfig: true,
				multiFactorConfig: true,
				recaptchaConfig: true,
				passwordPolicyConfig: true,
				emailPrivacyConfig: true,
				mobileLinksConfig: true
			};
			for (const key in request) if (!(key in validKeys)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `"${key}" is not a valid UpdateProjectConfigRequest parameter.`);
			if (typeof request.smsRegionConfig !== "undefined") auth_config_1.SmsRegionsAuthConfig.validate(request.smsRegionConfig);
			if (typeof request.multiFactorConfig !== "undefined") auth_config_1.MultiFactorAuthConfig.validate(request.multiFactorConfig);
			if (typeof request.recaptchaConfig !== "undefined") auth_config_1.RecaptchaAuthConfig.validate(request.recaptchaConfig);
			if (typeof request.passwordPolicyConfig !== "undefined") auth_config_1.PasswordPolicyAuthConfig.validate(request.passwordPolicyConfig);
			if (typeof request.emailPrivacyConfig !== "undefined") auth_config_1.EmailPrivacyAuthConfig.validate(request.emailPrivacyConfig);
			if (typeof request.mobileLinksConfig !== "undefined") auth_config_1.MobileLinksAuthConfig.validate(request.mobileLinksConfig);
		}
		/**
		* Build the corresponding server request for a UpdateProjectConfigRequest object.
		* @param configOptions - The properties to convert to a server request.
		* @returns  The equivalent server request.
		*
		* @internal
		*/
		static buildServerRequest(configOptions) {
			ProjectConfig.validate(configOptions);
			const request = {};
			if (typeof configOptions.smsRegionConfig !== "undefined") request.smsRegionConfig = configOptions.smsRegionConfig;
			if (typeof configOptions.multiFactorConfig !== "undefined") request.mfa = auth_config_1.MultiFactorAuthConfig.buildServerRequest(configOptions.multiFactorConfig);
			if (typeof configOptions.recaptchaConfig !== "undefined") request.recaptchaConfig = auth_config_1.RecaptchaAuthConfig.buildServerRequest(configOptions.recaptchaConfig);
			if (typeof configOptions.passwordPolicyConfig !== "undefined") request.passwordPolicyConfig = auth_config_1.PasswordPolicyAuthConfig.buildServerRequest(configOptions.passwordPolicyConfig);
			if (typeof configOptions.emailPrivacyConfig !== "undefined") request.emailPrivacyConfig = configOptions.emailPrivacyConfig;
			if (typeof configOptions.mobileLinksConfig !== "undefined") request.mobileLinksConfig = configOptions.mobileLinksConfig;
			return request;
		}
		/**
		* The Project Config object constructor.
		*
		* @param response - The server side response used to initialize the Project Config object.
		* @constructor
		* @internal
		*/
		constructor(response) {
			if (typeof response.smsRegionConfig !== "undefined") this.smsRegionConfig = response.smsRegionConfig;
			if (typeof response.mfa !== "undefined") this.multiFactorConfig_ = new auth_config_1.MultiFactorAuthConfig(response.mfa);
			if (typeof response.recaptchaConfig !== "undefined") this.recaptchaConfig_ = new auth_config_1.RecaptchaAuthConfig(response.recaptchaConfig);
			if (typeof response.passwordPolicyConfig !== "undefined") this.passwordPolicyConfig = new auth_config_1.PasswordPolicyAuthConfig(response.passwordPolicyConfig);
			if (typeof response.emailPrivacyConfig !== "undefined") this.emailPrivacyConfig = response.emailPrivacyConfig;
			if (typeof response.mobileLinksConfig !== "undefined") this.mobileLinksConfig = response.mobileLinksConfig;
		}
		/**
		* Returns a JSON-serializable representation of this object.
		*
		* @returns A JSON-serializable representation of this object.
		*/
		toJSON() {
			const json = {
				smsRegionConfig: (0, deep_copy_1.deepCopy)(this.smsRegionConfig),
				multiFactorConfig: (0, deep_copy_1.deepCopy)(this.multiFactorConfig),
				recaptchaConfig: (0, deep_copy_1.deepCopy)(this.recaptchaConfig),
				passwordPolicyConfig: (0, deep_copy_1.deepCopy)(this.passwordPolicyConfig),
				emailPrivacyConfig: (0, deep_copy_1.deepCopy)(this.emailPrivacyConfig),
				mobileLinksConfig: (0, deep_copy_1.deepCopy)(this.mobileLinksConfig)
			};
			if (typeof json.smsRegionConfig === "undefined") delete json.smsRegionConfig;
			if (typeof json.multiFactorConfig === "undefined") delete json.multiFactorConfig;
			if (typeof json.recaptchaConfig === "undefined") delete json.recaptchaConfig;
			if (typeof json.passwordPolicyConfig === "undefined") delete json.passwordPolicyConfig;
			if (typeof json.emailPrivacyConfig === "undefined") delete json.emailPrivacyConfig;
			if (typeof json.mobileLinksConfig === "undefined") delete json.mobileLinksConfig;
			return json;
		}
	};
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/auth-api-request.js
/*! firebase-admin v14.2.0 */
var require_auth_api_request = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2017 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.TenantAwareAuthRequestHandler = exports.AuthRequestHandler = exports.AbstractAuthRequestHandler = exports.FIREBASE_AUTH_SIGN_UP_NEW_USER = exports.FIREBASE_AUTH_SET_ACCOUNT_INFO = exports.FIREBASE_AUTH_BATCH_DELETE_ACCOUNTS = exports.FIREBASE_AUTH_DELETE_ACCOUNT = exports.FIREBASE_AUTH_GET_ACCOUNTS_INFO = exports.FIREBASE_AUTH_GET_ACCOUNT_INFO = exports.FIREBASE_AUTH_DOWNLOAD_ACCOUNT = exports.FIREBASE_AUTH_UPLOAD_ACCOUNT = exports.FIREBASE_AUTH_CREATE_SESSION_COOKIE = exports.EMAIL_ACTION_REQUEST_TYPES = exports.RESERVED_CLAIMS = void 0;
	exports.useEmulator = useEmulator;
	var validator = require_validator();
	var deep_copy_1 = require_deep_copy();
	var error_1 = require_error$1();
	var error_2 = require_error$4();
	var api_request_1 = require_api_request();
	var utils = require_utils$2();
	var user_import_builder_1 = require_user_import_builder();
	var action_code_settings_builder_1 = require_action_code_settings_builder();
	var tenant_1 = require_tenant();
	var identifier_1 = require_identifier();
	var auth_config_1 = require_auth_config();
	var project_config_1 = require_project_config();
	/** Firebase Auth request header. */
	var FIREBASE_AUTH_HEADERS = { "X-Client-Version": `Node/Admin/${utils.getSdkVersion()}` };
	/** Firebase Auth request timeout duration in milliseconds. */
	var FIREBASE_AUTH_TIMEOUT = 25e3;
	/** List of reserved claims which cannot be provided when creating a custom token. */
	exports.RESERVED_CLAIMS = [
		"acr",
		"amr",
		"at_hash",
		"aud",
		"auth_time",
		"azp",
		"cnf",
		"c_hash",
		"exp",
		"iat",
		"iss",
		"jti",
		"nbf",
		"nonce",
		"sub",
		"firebase"
	];
	/** List of supported email action request types. */
	exports.EMAIL_ACTION_REQUEST_TYPES = [
		"PASSWORD_RESET",
		"VERIFY_EMAIL",
		"EMAIL_SIGNIN",
		"VERIFY_AND_CHANGE_EMAIL"
	];
	/** Maximum allowed number of characters in the custom claims payload. */
	var MAX_CLAIMS_PAYLOAD_SIZE = 1e3;
	/** Maximum allowed number of users to batch download at one time. */
	var MAX_DOWNLOAD_ACCOUNT_PAGE_SIZE = 1e3;
	/** Maximum allowed number of users to batch upload at one time. */
	var MAX_UPLOAD_ACCOUNT_BATCH_SIZE = 1e3;
	/** Maximum allowed number of users to batch get at one time. */
	var MAX_GET_ACCOUNTS_BATCH_SIZE = 100;
	/** Maximum allowed number of users to batch delete at one time. */
	var MAX_DELETE_ACCOUNTS_BATCH_SIZE = 1e3;
	/** Minimum allowed session cookie duration in seconds (5 minutes). */
	var MIN_SESSION_COOKIE_DURATION_SECS = 300;
	/** Maximum allowed session cookie duration in seconds (2 weeks). */
	var MAX_SESSION_COOKIE_DURATION_SECS = 1209600;
	/** Maximum allowed number of provider configurations to batch download at one time. */
	var MAX_LIST_PROVIDER_CONFIGURATION_PAGE_SIZE = 100;
	/** The Firebase Auth backend base URL format. */
	var FIREBASE_AUTH_BASE_URL_FORMAT = "https://identitytoolkit.googleapis.com/{version}/projects/{projectId}{api}";
	/** Firebase Auth base URlLformat when using the auth emultor. */
	var FIREBASE_AUTH_EMULATOR_BASE_URL_FORMAT = "http://{host}/identitytoolkit.googleapis.com/{version}/projects/{projectId}{api}";
	/** The Firebase Auth backend multi-tenancy base URL format. */
	var FIREBASE_AUTH_TENANT_URL_FORMAT = FIREBASE_AUTH_BASE_URL_FORMAT.replace("projects/{projectId}", "projects/{projectId}/tenants/{tenantId}");
	/** Firebase Auth base URL format when using the auth emultor with multi-tenancy. */
	var FIREBASE_AUTH_EMULATOR_TENANT_URL_FORMAT = FIREBASE_AUTH_EMULATOR_BASE_URL_FORMAT.replace("projects/{projectId}", "projects/{projectId}/tenants/{tenantId}");
	/** Maximum allowed number of tenants to download at one time. */
	var MAX_LIST_TENANT_PAGE_SIZE = 1e3;
	/**
	* Enum for the user write operation type.
	*/
	var WriteOperationType;
	(function(WriteOperationType) {
		WriteOperationType["Create"] = "create";
		WriteOperationType["Update"] = "update";
		WriteOperationType["Upload"] = "upload";
	})(WriteOperationType || (WriteOperationType = {}));
	/** Defines a base utility to help with resource URL construction. */
	var AuthResourceUrlBuilder = class {
		/**
		* The resource URL builder constructor.
		*
		* @param app - The app for this URL builder.
		* @param version - The endpoint API version.
		* @param emulatorHost - Optional emulator host captured at init time.
		* @constructor
		*/
		constructor(app, version = "v1", emHost) {
			this.app = app;
			this.version = version;
			if (emHost) this.urlFormat = utils.formatString(FIREBASE_AUTH_EMULATOR_BASE_URL_FORMAT, { host: emHost });
			else this.urlFormat = FIREBASE_AUTH_BASE_URL_FORMAT;
		}
		/**
		* Returns the resource URL corresponding to the provided parameters.
		*
		* @param api - The backend API name.
		* @param params - The optional additional parameters to substitute in the
		*     URL path.
		* @returns The corresponding resource URL.
		*/
		getUrl(api, params) {
			return this.getProjectId().then((projectId) => {
				const baseParams = {
					version: this.version,
					projectId,
					api: api || ""
				};
				const baseUrl = utils.formatString(this.urlFormat, baseParams);
				return utils.formatString(baseUrl, params || {});
			});
		}
		getProjectId() {
			if (this.projectId) return Promise.resolve(this.projectId);
			return utils.findProjectId(this.app).then((projectId) => {
				if (!validator.isNonEmptyString(projectId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CREDENTIAL, "Failed to determine project ID for Auth. Initialize the SDK with service account credentials or set project ID as an app option. Alternatively set the GOOGLE_CLOUD_PROJECT environment variable.");
				this.projectId = projectId;
				return projectId;
			});
		}
	};
	/** Tenant aware resource builder utility. */
	var TenantAwareAuthResourceUrlBuilder = class extends AuthResourceUrlBuilder {
		/**
		* The tenant aware resource URL builder constructor.
		*
		* @param app - The app for this URL builder.
		* @param version - The endpoint API version.
		* @param tenantId - The tenant ID.
		* @param emHost - Optional emulator host captured at init time.
		* @constructor
		*/
		constructor(app, version, tenantId, emHost) {
			super(app, version, emHost);
			this.app = app;
			this.version = version;
			this.tenantId = tenantId;
			if (emHost) this.urlFormat = utils.formatString(FIREBASE_AUTH_EMULATOR_TENANT_URL_FORMAT, { host: emHost });
			else this.urlFormat = FIREBASE_AUTH_TENANT_URL_FORMAT;
		}
		/**
		* Returns the resource URL corresponding to the provided parameters.
		*
		* @param api - The backend API name.
		* @param params - The optional additional parameters to substitute in the
		*     URL path.
		* @returns The corresponding resource URL.
		*/
		getUrl(api, params) {
			return super.getUrl(api, params).then((url) => {
				return utils.formatString(url, { tenantId: this.tenantId });
			});
		}
	};
	/**
	* Auth-specific HTTP client which uses the special "owner" token
	* when communicating with the Auth Emulator.
	*/
	var AuthHttpClient = class extends api_request_1.AuthorizedHttpClient {
		constructor(app, isEmulator) {
			super(app);
			this.isEmulator = isEmulator;
		}
		getToken() {
			if (this.isEmulator) return Promise.resolve("owner");
			return super.getToken();
		}
	};
	/**
	* Validates an AuthFactorInfo object. All unsupported parameters
	* are removed from the original request. If an invalid field is passed
	* an error is thrown.
	*
	* @param request - The AuthFactorInfo request object.
	*/
	function validateAuthFactorInfo(request) {
		const validKeys = {
			mfaEnrollmentId: true,
			displayName: true,
			phoneInfo: true,
			enrolledAt: true
		};
		for (const key in request) if (!(key in validKeys)) delete request[key];
		const authFactorInfoIdentifier = request.mfaEnrollmentId || request.phoneInfo || JSON.stringify(request);
		if (typeof request.mfaEnrollmentId !== "undefined" && !validator.isNonEmptyString(request.mfaEnrollmentId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_UID, "The second factor \"uid\" must be a valid non-empty string.");
		if (typeof request.displayName !== "undefined" && !validator.isString(request.displayName)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_DISPLAY_NAME, `The second factor "displayName" for "${authFactorInfoIdentifier}" must be a valid string.`);
		if (typeof request.enrolledAt !== "undefined" && !validator.isISODateString(request.enrolledAt)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ENROLLMENT_TIME, `The second factor "enrollmentTime" for "${authFactorInfoIdentifier}" must be a valid UTC date string.`);
		if (typeof request.phoneInfo !== "undefined") {
			if (!validator.isPhoneNumber(request.phoneInfo)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PHONE_NUMBER, `The second factor "phoneNumber" for "${authFactorInfoIdentifier}" must be a non-empty E.164 standard compliant identifier string.`);
		} else throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ENROLLED_FACTORS, "MFAInfo object provided is invalid.");
	}
	/**
	* Validates a providerUserInfo object. All unsupported parameters
	* are removed from the original request. If an invalid field is passed
	* an error is thrown.
	*
	* @param request - The providerUserInfo request object.
	*/
	function validateProviderUserInfo(request) {
		const validKeys = {
			rawId: true,
			providerId: true,
			email: true,
			displayName: true,
			photoUrl: true
		};
		for (const key in request) if (!(key in validKeys)) delete request[key];
		if (!validator.isNonEmptyString(request.providerId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID);
		if (typeof request.displayName !== "undefined" && typeof request.displayName !== "string") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_DISPLAY_NAME, `The provider "displayName" for "${request.providerId}" must be a valid string.`);
		if (!validator.isNonEmptyString(request.rawId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_UID, `The provider "uid" for "${request.providerId}" must be a valid non-empty string.`);
		if (typeof request.email !== "undefined" && !validator.isEmail(request.email)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_EMAIL, `The provider "email" for "${request.providerId}" must be a valid email string.`);
		if (typeof request.photoUrl !== "undefined" && !validator.isURL(request.photoUrl)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PHOTO_URL, `The provider "photoURL" for "${request.providerId}" must be a valid URL string.`);
	}
	/**
	* Validates a create/edit request object. All unsupported parameters
	* are removed from the original request. If an invalid field is passed
	* an error is thrown.
	*
	* @param request - The create/edit request object.
	* @param writeOperationType - The write operation type.
	*/
	function validateCreateEditRequest(request, writeOperationType) {
		const uploadAccountRequest = writeOperationType === WriteOperationType.Upload;
		const validKeys = {
			displayName: true,
			localId: true,
			email: true,
			password: true,
			rawPassword: true,
			emailVerified: true,
			photoUrl: true,
			disabled: true,
			disableUser: true,
			deleteAttribute: true,
			deleteProvider: true,
			sanityCheck: true,
			phoneNumber: true,
			customAttributes: true,
			validSince: true,
			linkProviderUserInfo: !uploadAccountRequest,
			tenantId: uploadAccountRequest,
			passwordHash: uploadAccountRequest,
			salt: uploadAccountRequest,
			createdAt: uploadAccountRequest,
			lastLoginAt: uploadAccountRequest,
			providerUserInfo: uploadAccountRequest,
			mfaInfo: uploadAccountRequest,
			mfa: !uploadAccountRequest
		};
		for (const key in request) if (!(key in validKeys)) delete request[key];
		if (typeof request.tenantId !== "undefined" && !validator.isNonEmptyString(request.tenantId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_TENANT_ID);
		if (typeof request.displayName !== "undefined" && !validator.isString(request.displayName)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_DISPLAY_NAME);
		if ((typeof request.localId !== "undefined" || uploadAccountRequest) && !validator.isUid(request.localId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_UID);
		if (typeof request.email !== "undefined" && !validator.isEmail(request.email)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_EMAIL);
		if (typeof request.phoneNumber !== "undefined" && !validator.isPhoneNumber(request.phoneNumber)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PHONE_NUMBER);
		if (typeof request.password !== "undefined" && !validator.isPassword(request.password)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PASSWORD);
		if (typeof request.rawPassword !== "undefined" && !validator.isPassword(request.rawPassword)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PASSWORD);
		if (typeof request.emailVerified !== "undefined" && typeof request.emailVerified !== "boolean") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_EMAIL_VERIFIED);
		if (typeof request.photoUrl !== "undefined" && !validator.isURL(request.photoUrl)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PHOTO_URL);
		if (typeof request.disabled !== "undefined" && typeof request.disabled !== "boolean") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_DISABLED_FIELD);
		if (typeof request.validSince !== "undefined" && !validator.isNumber(request.validSince)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_TOKENS_VALID_AFTER_TIME);
		if (typeof request.createdAt !== "undefined" && !validator.isNumber(request.createdAt)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CREATION_TIME);
		if (typeof request.lastLoginAt !== "undefined" && !validator.isNumber(request.lastLoginAt)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_LAST_SIGN_IN_TIME);
		if (typeof request.disableUser !== "undefined" && typeof request.disableUser !== "boolean") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_DISABLED_FIELD);
		if (typeof request.customAttributes !== "undefined") {
			let developerClaims;
			try {
				developerClaims = JSON.parse(request.customAttributes);
			} catch (error) {
				throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CLAIMS, error.message);
			}
			const invalidClaims = [];
			exports.RESERVED_CLAIMS.forEach((blacklistedClaim) => {
				if (Object.prototype.hasOwnProperty.call(developerClaims, blacklistedClaim)) invalidClaims.push(blacklistedClaim);
			});
			if (invalidClaims.length > 0) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.FORBIDDEN_CLAIM, invalidClaims.length > 1 ? `Developer claims "${invalidClaims.join("\", \"")}" are reserved and cannot be specified.` : `Developer claim "${invalidClaims[0]}" is reserved and cannot be specified.`);
			if (request.customAttributes.length > MAX_CLAIMS_PAYLOAD_SIZE) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.CLAIMS_TOO_LARGE, `Developer claims payload should not exceed ${MAX_CLAIMS_PAYLOAD_SIZE} characters.`);
		}
		if (typeof request.passwordHash !== "undefined" && !validator.isString(request.passwordHash)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PASSWORD_HASH);
		if (typeof request.salt !== "undefined" && !validator.isString(request.salt)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PASSWORD_SALT);
		if (typeof request.providerUserInfo !== "undefined" && !validator.isArray(request.providerUserInfo)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_DATA);
		else if (validator.isArray(request.providerUserInfo)) request.providerUserInfo.forEach((providerUserInfoEntry) => {
			validateProviderUserInfo(providerUserInfoEntry);
		});
		if (typeof request.linkProviderUserInfo !== "undefined") validateProviderUserInfo(request.linkProviderUserInfo);
		let enrollments = null;
		if (request.mfaInfo) enrollments = request.mfaInfo;
		else if (request.mfa && request.mfa.enrollments) enrollments = request.mfa.enrollments;
		if (enrollments) {
			if (!validator.isArray(enrollments)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ENROLLED_FACTORS);
			enrollments.forEach((authFactorInfoEntry) => {
				validateAuthFactorInfo(authFactorInfoEntry);
			});
		}
	}
	/**
	* Instantiates the createSessionCookie endpoint settings.
	*
	* @internal
	*/
	exports.FIREBASE_AUTH_CREATE_SESSION_COOKIE = new api_request_1.ApiSettings(":createSessionCookie", "POST").setRequestValidator((request) => {
		if (!validator.isNonEmptyString(request.idToken)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ID_TOKEN);
		if (!validator.isNumber(request.validDuration) || request.validDuration < MIN_SESSION_COOKIE_DURATION_SECS || request.validDuration > MAX_SESSION_COOKIE_DURATION_SECS) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_SESSION_COOKIE_DURATION);
	}).setResponseValidator((response) => {
		if (!validator.isNonEmptyString(response.data?.sessionCookie)) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/**
	* Instantiates the uploadAccount endpoint settings.
	*
	* @internal
	*/
	exports.FIREBASE_AUTH_UPLOAD_ACCOUNT = new api_request_1.ApiSettings("/accounts:batchCreate", "POST");
	/**
	* Instantiates the downloadAccount endpoint settings.
	*
	* @internal
	*/
	exports.FIREBASE_AUTH_DOWNLOAD_ACCOUNT = new api_request_1.ApiSettings("/accounts:batchGet", "GET").setRequestValidator((request) => {
		if (typeof request.nextPageToken !== "undefined" && !validator.isNonEmptyString(request.nextPageToken)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PAGE_TOKEN);
		if (!validator.isNumber(request.maxResults) || request.maxResults <= 0 || request.maxResults > MAX_DOWNLOAD_ACCOUNT_PAGE_SIZE) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `Required "maxResults" must be a positive integer that does not exceed ${MAX_DOWNLOAD_ACCOUNT_PAGE_SIZE}.`);
	});
	/**
	* Instantiates the getAccountInfo endpoint settings.
	*
	* @internal
	*/
	exports.FIREBASE_AUTH_GET_ACCOUNT_INFO = new api_request_1.ApiSettings("/accounts:lookup", "POST").setRequestValidator((request) => {
		if (!request.localId && !request.email && !request.phoneNumber && !request.federatedUserId) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Server request is missing user identifier");
	}).setResponseValidator((response) => {
		const data = response.data;
		if (!data.users || !data.users.length) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.USER_NOT_FOUND,
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/**
	* Instantiates the getAccountInfo endpoint settings for use when fetching info
	* for multiple accounts.
	*
	* @internal
	*/
	exports.FIREBASE_AUTH_GET_ACCOUNTS_INFO = new api_request_1.ApiSettings("/accounts:lookup", "POST").setRequestValidator((request) => {
		if (!request.localId && !request.email && !request.phoneNumber && !request.federatedUserId) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Server request is missing user identifier");
	});
	/**
	* Instantiates the deleteAccount endpoint settings.
	*
	* @internal
	*/
	exports.FIREBASE_AUTH_DELETE_ACCOUNT = new api_request_1.ApiSettings("/accounts:delete", "POST").setRequestValidator((request) => {
		if (!request.localId) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Server request is missing user identifier");
	});
	/**
	* @internal
	*/
	exports.FIREBASE_AUTH_BATCH_DELETE_ACCOUNTS = new api_request_1.ApiSettings("/accounts:batchDelete", "POST").setRequestValidator((request) => {
		if (!request.localIds) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Server request is missing user identifiers");
		if (typeof request.force === "undefined" || request.force !== true) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Server request is missing force=true field");
	}).setResponseValidator((response) => {
		(response.data.errors || []).forEach((batchDeleteErrorInfo) => {
			if (typeof batchDeleteErrorInfo.index === "undefined") throw new error_1.FirebaseAuthError({
				...error_1.authClientErrorCode.INTERNAL_ERROR,
				message: "INTERNAL ASSERT FAILED: Server BatchDeleteAccountResponse is missing an errors.index field",
				httpResponse: (0, error_2.toHttpResponse)(response)
			});
			if (!batchDeleteErrorInfo.localId) throw new error_1.FirebaseAuthError({
				...error_1.authClientErrorCode.INTERNAL_ERROR,
				message: "INTERNAL ASSERT FAILED: Server BatchDeleteAccountResponse is missing an errors.localId field",
				httpResponse: (0, error_2.toHttpResponse)(response)
			});
		});
	});
	/**
	* Instantiates the setAccountInfo endpoint settings for updating existing accounts.
	*
	* @internal
	*/
	exports.FIREBASE_AUTH_SET_ACCOUNT_INFO = new api_request_1.ApiSettings("/accounts:update", "POST").setRequestValidator((request) => {
		if (typeof request.localId === "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Server request is missing user identifier");
		if (typeof request.tenantId !== "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"tenantId\" is an invalid \"UpdateRequest\" property.");
		validateCreateEditRequest(request, WriteOperationType.Update);
	}).setResponseValidator((response) => {
		if (!response.data?.localId) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.USER_NOT_FOUND,
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/**
	* Instantiates the signupNewUser endpoint settings for creating a new user with or without
	* uid being specified. The backend will create a new one if not provided and return it.
	*
	* @internal
	*/
	exports.FIREBASE_AUTH_SIGN_UP_NEW_USER = new api_request_1.ApiSettings("/accounts", "POST").setRequestValidator((request) => {
		if (typeof request.customAttributes !== "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"customAttributes\" cannot be set when creating a new user.");
		if (typeof request.validSince !== "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"validSince\" cannot be set when creating a new user.");
		if (typeof request.tenantId !== "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"tenantId\" is an invalid \"CreateRequest\" property.");
		validateCreateEditRequest(request, WriteOperationType.Create);
	}).setResponseValidator((response) => {
		if (!response.data?.localId) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			message: "INTERNAL ASSERT FAILED: Unable to create new user",
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	var FIREBASE_AUTH_GET_OOB_CODE = new api_request_1.ApiSettings("/accounts:sendOobCode", "POST").setRequestValidator((request) => {
		if (!validator.isEmail(request.email)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_EMAIL);
		if (typeof request.newEmail !== "undefined" && !validator.isEmail(request.newEmail)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_NEW_EMAIL);
		if (exports.EMAIL_ACTION_REQUEST_TYPES.indexOf(request.requestType) === -1) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `"${request.requestType}" is not a supported email action request type.`);
	}).setResponseValidator((response) => {
		if (!response.data?.oobLink) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			message: "INTERNAL ASSERT FAILED: Unable to create the email action link",
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/**
	* Instantiates the retrieve OIDC configuration endpoint settings.
	*
	* @internal
	*/
	var GET_OAUTH_IDP_CONFIG = new api_request_1.ApiSettings("/oauthIdpConfigs/{providerId}", "GET").setResponseValidator((response) => {
		const data = response.data;
		if (!validator.isNonEmptyString(data?.name)) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			message: "INTERNAL ASSERT FAILED: Unable to get OIDC configuration",
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/**
	* Instantiates the delete OIDC configuration endpoint settings.
	*
	* @internal
	*/
	var DELETE_OAUTH_IDP_CONFIG = new api_request_1.ApiSettings("/oauthIdpConfigs/{providerId}", "DELETE");
	/**
	* Instantiates the create OIDC configuration endpoint settings.
	*
	* @internal
	*/
	var CREATE_OAUTH_IDP_CONFIG = new api_request_1.ApiSettings("/oauthIdpConfigs?oauthIdpConfigId={providerId}", "POST").setResponseValidator((response) => {
		const data = response.data;
		if (!validator.isNonEmptyString(data?.name)) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			message: "INTERNAL ASSERT FAILED: Unable to create new OIDC configuration",
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/**
	* Instantiates the update OIDC configuration endpoint settings.
	*
	* @internal
	*/
	var UPDATE_OAUTH_IDP_CONFIG = new api_request_1.ApiSettings("/oauthIdpConfigs/{providerId}?updateMask={updateMask}", "PATCH").setResponseValidator((response) => {
		const data = response.data;
		if (!validator.isNonEmptyString(data?.name)) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			message: "INTERNAL ASSERT FAILED: Unable to update OIDC configuration",
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/**
	* Instantiates the list OIDC configuration endpoint settings.
	*
	* @internal
	*/
	var LIST_OAUTH_IDP_CONFIGS = new api_request_1.ApiSettings("/oauthIdpConfigs", "GET").setRequestValidator((request) => {
		if (typeof request.pageToken !== "undefined" && !validator.isNonEmptyString(request.pageToken)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PAGE_TOKEN);
		if (!validator.isNumber(request.pageSize) || request.pageSize <= 0 || request.pageSize > MAX_LIST_PROVIDER_CONFIGURATION_PAGE_SIZE) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `Required "maxResults" must be a positive integer that does not exceed ${MAX_LIST_PROVIDER_CONFIGURATION_PAGE_SIZE}.`);
	});
	/**
	* Instantiates the retrieve SAML configuration endpoint settings.
	*
	* @internal
	*/
	var GET_INBOUND_SAML_CONFIG = new api_request_1.ApiSettings("/inboundSamlConfigs/{providerId}", "GET").setResponseValidator((response) => {
		const data = response.data;
		if (!validator.isNonEmptyString(data?.name)) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			message: "INTERNAL ASSERT FAILED: Unable to get SAML configuration",
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/**
	* Instantiates the delete SAML configuration endpoint settings.
	*
	* @internal
	*/
	var DELETE_INBOUND_SAML_CONFIG = new api_request_1.ApiSettings("/inboundSamlConfigs/{providerId}", "DELETE");
	/**
	* Instantiates the create SAML configuration endpoint settings.
	*
	* @internal
	*/
	var CREATE_INBOUND_SAML_CONFIG = new api_request_1.ApiSettings("/inboundSamlConfigs?inboundSamlConfigId={providerId}", "POST").setResponseValidator((response) => {
		const data = response.data;
		if (!validator.isNonEmptyString(data?.name)) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			message: "INTERNAL ASSERT FAILED: Unable to create new SAML configuration",
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/**
	* Instantiates the update SAML configuration endpoint settings.
	*
	* @internal
	*/
	var UPDATE_INBOUND_SAML_CONFIG = new api_request_1.ApiSettings("/inboundSamlConfigs/{providerId}?updateMask={updateMask}", "PATCH").setResponseValidator((response) => {
		const data = response.data;
		if (!validator.isNonEmptyString(data?.name)) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			message: "INTERNAL ASSERT FAILED: Unable to update SAML configuration",
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/**
	* Instantiates the list SAML configuration endpoint settings.
	*
	* @internal
	*/
	var LIST_INBOUND_SAML_CONFIGS = new api_request_1.ApiSettings("/inboundSamlConfigs", "GET").setRequestValidator((request) => {
		if (typeof request.pageToken !== "undefined" && !validator.isNonEmptyString(request.pageToken)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PAGE_TOKEN);
		if (!validator.isNumber(request.pageSize) || request.pageSize <= 0 || request.pageSize > MAX_LIST_PROVIDER_CONFIGURATION_PAGE_SIZE) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `Required "maxResults" must be a positive integer that does not exceed ${MAX_LIST_PROVIDER_CONFIGURATION_PAGE_SIZE}.`);
	});
	/**
	* Class that provides the mechanism to send requests to the Firebase Auth backend endpoints.
	*
	* @internal
	*/
	var AbstractAuthRequestHandler = class AbstractAuthRequestHandler {
		/**
		* @param response - The response to check for errors.
		* @returns The error code if present; null otherwise.
		*/
		static getErrorCode(response) {
			return validator.isNonNullObject(response) && response.error && response.error.message || null;
		}
		static addUidToRequest(id, request) {
			if (!validator.isUid(id.uid)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_UID);
			request.localId ? request.localId.push(id.uid) : request.localId = [id.uid];
			return request;
		}
		static addEmailToRequest(id, request) {
			if (!validator.isEmail(id.email)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_EMAIL);
			request.email ? request.email.push(id.email) : request.email = [id.email];
			return request;
		}
		static addPhoneToRequest(id, request) {
			if (!validator.isPhoneNumber(id.phoneNumber)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PHONE_NUMBER);
			request.phoneNumber ? request.phoneNumber.push(id.phoneNumber) : request.phoneNumber = [id.phoneNumber];
			return request;
		}
		static addProviderToRequest(id, request) {
			if (!validator.isNonEmptyString(id.providerId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID);
			if (!validator.isNonEmptyString(id.providerUid)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_UID);
			const federatedUserId = {
				providerId: id.providerId,
				rawId: id.providerUid
			};
			request.federatedUserId ? request.federatedUserId.push(federatedUserId) : request.federatedUserId = [federatedUserId];
			return request;
		}
		/**
		* @param app - The app used to fetch access tokens to sign API requests.
		* @param emHost - Optional emulator host override. When provided (including
		*     null for explicitly no emulator), this value is used instead of reading
		*     from the FIREBASE_AUTH_EMULATOR_HOST environment variable.
		* @constructor
		*/
		constructor(app, emHost) {
			this.app = app;
			if (typeof app !== "object" || app === null || !("options" in app)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "First argument passed to admin.auth() must be a valid Firebase app instance.");
			this.emulatorHostValue = emHost !== void 0 ? emHost || void 0 : emulatorHost();
			this.httpClient = new AuthHttpClient(app, !!this.emulatorHostValue);
		}
		/**
		* Creates a new Firebase session cookie with the specified duration that can be used for
		* session management (set as a server side session cookie with custom cookie policy).
		* The session cookie JWT will have the same payload claims as the provided ID token.
		*
		* @param idToken - The Firebase ID token to exchange for a session cookie.
		* @param expiresIn - The session cookie duration in milliseconds.
		*
		* @returns A promise that resolves on success with the created session cookie.
		*/
		createSessionCookie(idToken, expiresIn) {
			const request = {
				idToken,
				validDuration: Math.floor(expiresIn / 1e3)
			};
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_CREATE_SESSION_COOKIE, request).then((response) => response.sessionCookie);
		}
		/**
		* Looks up a user by uid.
		*
		* @param uid - The uid of the user to lookup.
		* @returns A promise that resolves with the user information.
		*/
		getAccountInfoByUid(uid) {
			if (!validator.isUid(uid)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_UID));
			const request = { localId: [uid] };
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_GET_ACCOUNT_INFO, request);
		}
		/**
		* Looks up a user by email.
		*
		* @param email - The email of the user to lookup.
		* @returns A promise that resolves with the user information.
		*/
		getAccountInfoByEmail(email) {
			if (!validator.isEmail(email)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_EMAIL));
			const request = { email: [email] };
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_GET_ACCOUNT_INFO, request);
		}
		/**
		* Looks up a user by phone number.
		*
		* @param phoneNumber - The phone number of the user to lookup.
		* @returns A promise that resolves with the user information.
		*/
		getAccountInfoByPhoneNumber(phoneNumber) {
			if (!validator.isPhoneNumber(phoneNumber)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PHONE_NUMBER));
			const request = { phoneNumber: [phoneNumber] };
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_GET_ACCOUNT_INFO, request);
		}
		getAccountInfoByFederatedUid(providerId, rawId) {
			if (!validator.isNonEmptyString(providerId) || !validator.isNonEmptyString(rawId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID);
			const request = { federatedUserId: [{
				providerId,
				rawId
			}] };
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_GET_ACCOUNT_INFO, request);
		}
		/**
		* Looks up multiple users by their identifiers (uid, email, etc).
		*
		* @param identifiers - The identifiers indicating the users
		*     to be looked up. Must have <= 100 entries.
		* @param A - promise that resolves with the set of successfully
		*     looked up users. Possibly empty if no users were looked up.
		*/
		getAccountInfoByIdentifiers(identifiers) {
			if (identifiers.length === 0) return Promise.resolve({ users: [] });
			else if (identifiers.length > MAX_GET_ACCOUNTS_BATCH_SIZE) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.MAXIMUM_USER_COUNT_EXCEEDED, "`identifiers` parameter must have <= 100 entries.");
			let request = {};
			for (const id of identifiers) if ((0, identifier_1.isUidIdentifier)(id)) request = AbstractAuthRequestHandler.addUidToRequest(id, request);
			else if ((0, identifier_1.isEmailIdentifier)(id)) request = AbstractAuthRequestHandler.addEmailToRequest(id, request);
			else if ((0, identifier_1.isPhoneIdentifier)(id)) request = AbstractAuthRequestHandler.addPhoneToRequest(id, request);
			else if ((0, identifier_1.isProviderIdentifier)(id)) request = AbstractAuthRequestHandler.addProviderToRequest(id, request);
			else throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "Unrecognized identifier: " + id);
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_GET_ACCOUNTS_INFO, request);
		}
		/**
		* Exports the users (single batch only) with a size of maxResults and starting from
		* the offset as specified by pageToken.
		*
		* @param maxResults - The page size, 1000 if undefined. This is also the maximum
		*     allowed limit.
		* @param pageToken - The next page token. If not specified, returns users starting
		*     without any offset. Users are returned in the order they were created from oldest to
		*     newest, relative to the page token offset.
		* @returns A promise that resolves with the current batch of downloaded
		*     users and the next page token if available. For the last page, an empty list of users
		*     and no page token are returned.
		*/
		downloadAccount(maxResults = MAX_DOWNLOAD_ACCOUNT_PAGE_SIZE, pageToken) {
			const request = {
				maxResults,
				nextPageToken: pageToken
			};
			if (typeof request.nextPageToken === "undefined") delete request.nextPageToken;
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_DOWNLOAD_ACCOUNT, request).then((response) => {
				if (!response.users) response.users = [];
				return response;
			});
		}
		/**
		* Imports the list of users provided to Firebase Auth. This is useful when
		* migrating from an external authentication system without having to use the Firebase CLI SDK.
		* At most, 1000 users are allowed to be imported one at a time.
		* When importing a list of password users, UserImportOptions are required to be specified.
		*
		* @param users - The list of user records to import to Firebase Auth.
		* @param options - The user import options, required when the users provided
		*     include password credentials.
		* @returns A promise that resolves when the operation completes
		*     with the result of the import. This includes the number of successful imports, the number
		*     of failed uploads and their corresponding errors.
		*/
		uploadAccount(users, options) {
			const userImportBuilder = new user_import_builder_1.UserImportBuilder(users, options, (userRequest) => {
				validateCreateEditRequest(userRequest, WriteOperationType.Upload);
			});
			const request = userImportBuilder.buildRequest();
			if (validator.isArray(users) && users.length > MAX_UPLOAD_ACCOUNT_BATCH_SIZE) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.MAXIMUM_USER_COUNT_EXCEEDED, `A maximum of ${MAX_UPLOAD_ACCOUNT_BATCH_SIZE} users can be imported at once.`);
			if (!request.users || request.users.length === 0) return Promise.resolve(userImportBuilder.buildResponse([]));
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_UPLOAD_ACCOUNT, request).then((response) => {
				const failedUploads = response.error || [];
				return userImportBuilder.buildResponse(failedUploads);
			});
		}
		/**
		* Deletes an account identified by a uid.
		*
		* @param uid - The uid of the user to delete.
		* @returns A promise that resolves when the user is deleted.
		*/
		deleteAccount(uid) {
			if (!validator.isUid(uid)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_UID));
			const request = { localId: uid };
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_DELETE_ACCOUNT, request);
		}
		deleteAccounts(uids, force) {
			if (uids.length === 0) return Promise.resolve({});
			else if (uids.length > MAX_DELETE_ACCOUNTS_BATCH_SIZE) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.MAXIMUM_USER_COUNT_EXCEEDED, "`uids` parameter must have <= 1000 entries.");
			const request = {
				localIds: [],
				force
			};
			uids.forEach((uid) => {
				if (!validator.isUid(uid)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_UID);
				request.localIds.push(uid);
			});
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_BATCH_DELETE_ACCOUNTS, request);
		}
		/**
		* Sets additional developer claims on an existing user identified by provided UID.
		*
		* @param uid - The user to edit.
		* @param customUserClaims - The developer claims to set.
		* @returns A promise that resolves when the operation completes
		*     with the user id that was edited.
		*/
		setCustomUserClaims(uid, customUserClaims) {
			if (!validator.isUid(uid)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_UID));
			else if (!validator.isObject(customUserClaims)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "CustomUserClaims argument must be an object or null."));
			if (customUserClaims === null) customUserClaims = {};
			const request = {
				localId: uid,
				customAttributes: JSON.stringify(customUserClaims)
			};
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_SET_ACCOUNT_INFO, request).then((response) => {
				return response.localId;
			});
		}
		/**
		* Edits an existing user.
		*
		* @param uid - The user to edit.
		* @param properties - The properties to set on the user.
		* @returns A promise that resolves when the operation completes
		*     with the user id that was edited.
		*/
		updateExistingAccount(uid, properties) {
			if (!validator.isUid(uid)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_UID));
			else if (!validator.isNonNullObject(properties)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "Properties argument must be a non-null object."));
			else if (validator.isNonNullObject(properties.providerToLink)) {
				if (!validator.isNonEmptyString(properties.providerToLink.providerId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "providerToLink.providerId of properties argument must be a non-empty string.");
				if (!validator.isNonEmptyString(properties.providerToLink.uid)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "providerToLink.uid of properties argument must be a non-empty string.");
			} else if (typeof properties.providersToUnlink !== "undefined") {
				if (!validator.isArray(properties.providersToUnlink)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "providersToUnlink of properties argument must be an array of strings.");
				properties.providersToUnlink.forEach((providerId) => {
					if (!validator.isNonEmptyString(providerId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "providersToUnlink of properties argument must be an array of strings.");
				});
			}
			const request = (0, deep_copy_1.deepCopy)(properties);
			request.localId = uid;
			const deletableParams = {
				displayName: "DISPLAY_NAME",
				photoURL: "PHOTO_URL"
			};
			request.deleteAttribute = [];
			for (const key in deletableParams) if (request[key] === null) {
				request.deleteAttribute.push(deletableParams[key]);
				delete request[key];
			}
			if (request.deleteAttribute.length === 0) delete request.deleteAttribute;
			if (request.phoneNumber === null) {
				request.deleteProvider ? request.deleteProvider.push("phone") : request.deleteProvider = ["phone"];
				delete request.phoneNumber;
			}
			if (typeof request.providerToLink !== "undefined") {
				request.linkProviderUserInfo = (0, deep_copy_1.deepCopy)(request.providerToLink);
				delete request.providerToLink;
				request.linkProviderUserInfo.rawId = request.linkProviderUserInfo.uid;
				delete request.linkProviderUserInfo.uid;
			}
			if (typeof request.providersToUnlink !== "undefined") {
				if (!validator.isArray(request.deleteProvider)) request.deleteProvider = [];
				request.deleteProvider = request.deleteProvider.concat(request.providersToUnlink);
				delete request.providersToUnlink;
			}
			if (typeof request.photoURL !== "undefined") {
				request.photoUrl = request.photoURL;
				delete request.photoURL;
			}
			if (typeof request.disabled !== "undefined") {
				request.disableUser = request.disabled;
				delete request.disabled;
			}
			if (validator.isNonNullObject(request.multiFactor)) {
				if (request.multiFactor.enrolledFactors === null) request.mfa = {};
				else if (validator.isArray(request.multiFactor.enrolledFactors)) {
					request.mfa = { enrollments: [] };
					try {
						request.multiFactor.enrolledFactors.forEach((multiFactorInfo) => {
							request.mfa.enrollments.push((0, user_import_builder_1.convertMultiFactorInfoToServerFormat)(multiFactorInfo));
						});
					} catch (e) {
						return Promise.reject(e);
					}
					if (request.mfa.enrollments.length === 0) delete request.mfa.enrollments;
				}
				delete request.multiFactor;
			}
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_SET_ACCOUNT_INFO, request).then((response) => {
				return response.localId;
			});
		}
		/**
		* Revokes all refresh tokens for the specified user identified by the uid provided.
		* In addition to revoking all refresh tokens for a user, all ID tokens issued
		* before revocation will also be revoked on the Auth backend. Any request with an
		* ID token generated before revocation will be rejected with a token expired error.
		* Note that due to the fact that the timestamp is stored in seconds, any tokens minted in
		* the same second as the revocation will still be valid. If there is a chance that a token
		* was minted in the last second, delay for 1 second before revoking.
		*
		* @param uid - The user whose tokens are to be revoked.
		* @returns A promise that resolves when the operation completes
		*     successfully with the user id of the corresponding user.
		*/
		revokeRefreshTokens(uid) {
			if (!validator.isUid(uid)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_UID));
			const request = {
				localId: uid,
				validSince: Math.floor((/* @__PURE__ */ new Date()).getTime() / 1e3)
			};
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_SET_ACCOUNT_INFO, request).then((response) => {
				return response.localId;
			});
		}
		/**
		* Create a new user with the properties supplied.
		*
		* @param properties - The properties to set on the user.
		* @returns A promise that resolves when the operation completes
		*     with the user id that was created.
		*/
		createNewAccount(properties) {
			if (!validator.isNonNullObject(properties)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "Properties argument must be a non-null object."));
			const request = (0, deep_copy_1.deepCopy)(properties);
			if (typeof request.photoURL !== "undefined") {
				request.photoUrl = request.photoURL;
				delete request.photoURL;
			}
			if (typeof request.uid !== "undefined") {
				request.localId = request.uid;
				delete request.uid;
			}
			if (validator.isNonNullObject(request.multiFactor)) {
				if (validator.isNonEmptyArray(request.multiFactor.enrolledFactors)) {
					const mfaInfo = [];
					try {
						request.multiFactor.enrolledFactors.forEach((multiFactorInfo) => {
							if ("enrollmentTime" in multiFactorInfo) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"enrollmentTime\" is not supported when adding second factors via \"createUser()\"");
							else if ("uid" in multiFactorInfo) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"uid\" is not supported when adding second factors via \"createUser()\"");
							mfaInfo.push((0, user_import_builder_1.convertMultiFactorInfoToServerFormat)(multiFactorInfo));
						});
					} catch (e) {
						return Promise.reject(e);
					}
					request.mfaInfo = mfaInfo;
				}
				delete request.multiFactor;
			}
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), exports.FIREBASE_AUTH_SIGN_UP_NEW_USER, request).then((response) => {
				return response.localId;
			});
		}
		/**
		* Generates the out of band email action link for the email specified using the action code settings provided.
		* Returns a promise that resolves with the generated link.
		*
		* @param requestType - The request type. This could be either used for password reset,
		*     email verification, email link sign-in.
		* @param email - The email of the user the link is being sent to.
		* @param actionCodeSettings - The optional action code setings which defines whether
		*     the link is to be handled by a mobile app and the additional state information to be passed in the
		*     deep link, etc. Required when requestType === 'EMAIL_SIGNIN'
		* @param newEmail - The email address the account is being updated to.
		*     Required only for VERIFY_AND_CHANGE_EMAIL requests.
		* @returns A promise that resolves with the email action link.
		*/
		getEmailActionLink(requestType, email, actionCodeSettings, newEmail) {
			let request = {
				requestType,
				email,
				returnOobLink: true,
				...typeof newEmail !== "undefined" && { newEmail }
			};
			if (typeof actionCodeSettings === "undefined" && requestType === "EMAIL_SIGNIN") return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "`actionCodeSettings` is required when `requestType` === 'EMAIL_SIGNIN'"));
			if (typeof actionCodeSettings !== "undefined" || requestType === "EMAIL_SIGNIN") try {
				const builder = new action_code_settings_builder_1.ActionCodeSettingsBuilder(actionCodeSettings);
				request = (0, deep_copy_1.deepExtend)(request, builder.buildRequest());
			} catch (e) {
				return Promise.reject(e);
			}
			if (requestType === "VERIFY_AND_CHANGE_EMAIL" && typeof newEmail === "undefined") return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "`newEmail` is required when `requestType` === 'VERIFY_AND_CHANGE_EMAIL'"));
			return this.invokeRequestHandler(this.getAuthUrlBuilder(), FIREBASE_AUTH_GET_OOB_CODE, request).then((response) => {
				return response.oobLink;
			});
		}
		/**
		* Looks up an OIDC provider configuration by provider ID.
		*
		* @param providerId - The provider identifier of the configuration to lookup.
		* @returns A promise that resolves with the provider configuration information.
		*/
		getOAuthIdpConfig(providerId) {
			if (!auth_config_1.OIDCConfig.isProviderId(providerId)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID));
			return this.invokeRequestHandler(this.getProjectConfigUrlBuilder(), GET_OAUTH_IDP_CONFIG, {}, { providerId });
		}
		/**
		* Lists the OIDC configurations (single batch only) with a size of maxResults and starting from
		* the offset as specified by pageToken.
		*
		* @param maxResults - The page size, 100 if undefined. This is also the maximum
		*     allowed limit.
		* @param pageToken - The next page token. If not specified, returns OIDC configurations
		*     without any offset. Configurations are returned in the order they were created from oldest to
		*     newest, relative to the page token offset.
		* @returns A promise that resolves with the current batch of downloaded
		*     OIDC configurations and the next page token if available. For the last page, an empty list of provider
		*     configuration and no page token are returned.
		*/
		listOAuthIdpConfigs(maxResults = MAX_LIST_PROVIDER_CONFIGURATION_PAGE_SIZE, pageToken) {
			const request = { pageSize: maxResults };
			if (typeof pageToken !== "undefined") request.pageToken = pageToken;
			return this.invokeRequestHandler(this.getProjectConfigUrlBuilder(), LIST_OAUTH_IDP_CONFIGS, request).then((response) => {
				if (!response.oauthIdpConfigs) {
					response.oauthIdpConfigs = [];
					delete response.nextPageToken;
				}
				return response;
			});
		}
		/**
		* Deletes an OIDC configuration identified by a providerId.
		*
		* @param providerId - The identifier of the OIDC configuration to delete.
		* @returns A promise that resolves when the OIDC provider is deleted.
		*/
		deleteOAuthIdpConfig(providerId) {
			if (!auth_config_1.OIDCConfig.isProviderId(providerId)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID));
			return this.invokeRequestHandler(this.getProjectConfigUrlBuilder(), DELETE_OAUTH_IDP_CONFIG, {}, { providerId }).then(() => {});
		}
		/**
		* Creates a new OIDC provider configuration with the properties provided.
		*
		* @param options - The properties to set on the new OIDC provider configuration to be created.
		* @returns A promise that resolves with the newly created OIDC
		*     configuration.
		*/
		createOAuthIdpConfig(options) {
			let request;
			try {
				request = auth_config_1.OIDCConfig.buildServerRequest(options) || {};
			} catch (e) {
				return Promise.reject(e);
			}
			const providerId = options.providerId;
			return this.invokeRequestHandler(this.getProjectConfigUrlBuilder(), CREATE_OAUTH_IDP_CONFIG, request, { providerId }).then((response) => {
				if (!auth_config_1.OIDCConfig.getProviderIdFromResourceName(response.name)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Unable to create new OIDC provider configuration");
				return response;
			});
		}
		/**
		* Updates an existing OIDC provider configuration with the properties provided.
		*
		* @param providerId - The provider identifier of the OIDC configuration to update.
		* @param options - The properties to update on the existing configuration.
		* @returns A promise that resolves with the modified provider
		*     configuration.
		*/
		updateOAuthIdpConfig(providerId, options) {
			if (!auth_config_1.OIDCConfig.isProviderId(providerId)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID));
			let request;
			try {
				request = auth_config_1.OIDCConfig.buildServerRequest(options, true) || {};
			} catch (e) {
				return Promise.reject(e);
			}
			const updateMask = utils.generateUpdateMask(request);
			return this.invokeRequestHandler(this.getProjectConfigUrlBuilder(), UPDATE_OAUTH_IDP_CONFIG, request, {
				providerId,
				updateMask: updateMask.join(",")
			}).then((response) => {
				if (!auth_config_1.OIDCConfig.getProviderIdFromResourceName(response.name)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Unable to update OIDC provider configuration");
				return response;
			});
		}
		/**
		* Looks up an SAML provider configuration by provider ID.
		*
		* @param providerId - The provider identifier of the configuration to lookup.
		* @returns A promise that resolves with the provider configuration information.
		*/
		getInboundSamlConfig(providerId) {
			if (!auth_config_1.SAMLConfig.isProviderId(providerId)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID));
			return this.invokeRequestHandler(this.getProjectConfigUrlBuilder(), GET_INBOUND_SAML_CONFIG, {}, { providerId });
		}
		/**
		* Lists the SAML configurations (single batch only) with a size of maxResults and starting from
		* the offset as specified by pageToken.
		*
		* @param maxResults - The page size, 100 if undefined. This is also the maximum
		*     allowed limit.
		* @param pageToken - The next page token. If not specified, returns SAML configurations starting
		*     without any offset. Configurations are returned in the order they were created from oldest to
		*     newest, relative to the page token offset.
		* @returns A promise that resolves with the current batch of downloaded
		*     SAML configurations and the next page token if available. For the last page, an empty list of provider
		*     configuration and no page token are returned.
		*/
		listInboundSamlConfigs(maxResults = MAX_LIST_PROVIDER_CONFIGURATION_PAGE_SIZE, pageToken) {
			const request = { pageSize: maxResults };
			if (typeof pageToken !== "undefined") request.pageToken = pageToken;
			return this.invokeRequestHandler(this.getProjectConfigUrlBuilder(), LIST_INBOUND_SAML_CONFIGS, request).then((response) => {
				if (!response.inboundSamlConfigs) {
					response.inboundSamlConfigs = [];
					delete response.nextPageToken;
				}
				return response;
			});
		}
		/**
		* Deletes a SAML configuration identified by a providerId.
		*
		* @param providerId - The identifier of the SAML configuration to delete.
		* @returns A promise that resolves when the SAML provider is deleted.
		*/
		deleteInboundSamlConfig(providerId) {
			if (!auth_config_1.SAMLConfig.isProviderId(providerId)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID));
			return this.invokeRequestHandler(this.getProjectConfigUrlBuilder(), DELETE_INBOUND_SAML_CONFIG, {}, { providerId }).then(() => {});
		}
		/**
		* Creates a new SAML provider configuration with the properties provided.
		*
		* @param options - The properties to set on the new SAML provider configuration to be created.
		* @returns A promise that resolves with the newly created SAML
		*     configuration.
		*/
		createInboundSamlConfig(options) {
			let request;
			try {
				request = auth_config_1.SAMLConfig.buildServerRequest(options) || {};
			} catch (e) {
				return Promise.reject(e);
			}
			const providerId = options.providerId;
			return this.invokeRequestHandler(this.getProjectConfigUrlBuilder(), CREATE_INBOUND_SAML_CONFIG, request, { providerId }).then((response) => {
				if (!auth_config_1.SAMLConfig.getProviderIdFromResourceName(response.name)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Unable to create new SAML provider configuration");
				return response;
			});
		}
		/**
		* Updates an existing SAML provider configuration with the properties provided.
		*
		* @param providerId - The provider identifier of the SAML configuration to update.
		* @param options - The properties to update on the existing configuration.
		* @returns A promise that resolves with the modified provider
		*     configuration.
		*/
		updateInboundSamlConfig(providerId, options) {
			if (!auth_config_1.SAMLConfig.isProviderId(providerId)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID));
			let request;
			try {
				request = auth_config_1.SAMLConfig.buildServerRequest(options, true) || {};
			} catch (e) {
				return Promise.reject(e);
			}
			const updateMask = utils.generateUpdateMask(request);
			return this.invokeRequestHandler(this.getProjectConfigUrlBuilder(), UPDATE_INBOUND_SAML_CONFIG, request, {
				providerId,
				updateMask: updateMask.join(",")
			}).then((response) => {
				if (!auth_config_1.SAMLConfig.getProviderIdFromResourceName(response.name)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Unable to update SAML provider configuration");
				return response;
			});
		}
		/**
		* Invokes the request handler based on the API settings object passed.
		*
		* @param urlBuilder - The URL builder for Auth endpoints.
		* @param apiSettings - The API endpoint settings to apply to request and response.
		* @param requestData - The request data.
		* @param additionalResourceParams - Additional resource related params if needed.
		* @returns A promise that resolves with the response.
		*/
		invokeRequestHandler(urlBuilder, apiSettings, requestData, additionalResourceParams) {
			return urlBuilder.getUrl(apiSettings.getEndpoint(), additionalResourceParams).then((url) => {
				if (requestData) apiSettings.getRequestValidator()(requestData);
				const req = {
					method: apiSettings.getHttpMethod(),
					url,
					headers: FIREBASE_AUTH_HEADERS,
					data: requestData,
					timeout: FIREBASE_AUTH_TIMEOUT
				};
				return this.httpClient.send(req);
			}).then((response) => {
				const responseValidator = apiSettings.getResponseValidator();
				if (responseValidator) responseValidator(response);
				return response.data;
			}).catch((err) => {
				if (err instanceof api_request_1.RequestResponseError) {
					const errorCode = AbstractAuthRequestHandler.getErrorCode(err.response.data);
					if (!errorCode) throw new error_1.FirebaseAuthError({
						...error_1.authClientErrorCode.INTERNAL_ERROR,
						message: "An internal error occurred while attempting to extract the errorcode from the error.",
						cause: err,
						httpResponse: (0, error_2.toHttpResponse)(err.response)
					});
					throw error_1.FirebaseAuthError.fromServerError(errorCode, void 0, err);
				}
				throw err;
			});
		}
		/**
		* @returns The current Auth user management resource URL builder.
		*/
		getAuthUrlBuilder() {
			if (!this.authUrlBuilder) this.authUrlBuilder = this.newAuthUrlBuilder();
			return this.authUrlBuilder;
		}
		/**
		* @returns The current project config resource URL builder.
		*/
		getProjectConfigUrlBuilder() {
			if (!this.projectConfigUrlBuilder) this.projectConfigUrlBuilder = this.newProjectConfigUrlBuilder();
			return this.projectConfigUrlBuilder;
		}
	};
	exports.AbstractAuthRequestHandler = AbstractAuthRequestHandler;
	/** Instantiates the getConfig endpoint settings. */
	var GET_PROJECT_CONFIG = new api_request_1.ApiSettings("/config", "GET").setResponseValidator((response) => {
		if (useEmulator()) return;
		const data = response.data;
		if (!validator.isNonEmptyString(data?.name)) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			message: "INTERNAL ASSERT FAILED: Unable to get project config",
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/** Instantiates the updateConfig endpoint settings. */
	var UPDATE_PROJECT_CONFIG = new api_request_1.ApiSettings("/config?updateMask={updateMask}", "PATCH").setResponseValidator((response) => {
		if (useEmulator()) return;
		const data = response.data;
		if (!validator.isNonEmptyString(data?.name)) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			message: "INTERNAL ASSERT FAILED: Unable to update project config",
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/** Instantiates the getTenant endpoint settings. */
	var GET_TENANT = new api_request_1.ApiSettings("/tenants/{tenantId}", "GET").setResponseValidator((response) => {
		const data = response.data;
		if (!validator.isNonEmptyString(data?.name)) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			message: "INTERNAL ASSERT FAILED: Unable to get tenant",
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/** Instantiates the deleteTenant endpoint settings. */
	var DELETE_TENANT = new api_request_1.ApiSettings("/tenants/{tenantId}", "DELETE");
	/** Instantiates the updateTenant endpoint settings. */
	var UPDATE_TENANT = new api_request_1.ApiSettings("/tenants/{tenantId}?updateMask={updateMask}", "PATCH").setResponseValidator((response) => {
		const data = response.data;
		if (!validator.isNonEmptyString(data?.name) || !tenant_1.Tenant.getTenantIdFromResourceName(data?.name)) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			message: "INTERNAL ASSERT FAILED: Unable to update tenant",
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/** Instantiates the listTenants endpoint settings. */
	var LIST_TENANTS = new api_request_1.ApiSettings("/tenants", "GET").setRequestValidator((request) => {
		if (typeof request.pageToken !== "undefined" && !validator.isNonEmptyString(request.pageToken)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PAGE_TOKEN);
		if (!validator.isNumber(request.pageSize) || request.pageSize <= 0 || request.pageSize > MAX_LIST_TENANT_PAGE_SIZE) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `Required "maxResults" must be a positive non-zero number that does not exceed the allowed ${MAX_LIST_TENANT_PAGE_SIZE}.`);
	});
	/** Instantiates the createTenant endpoint settings. */
	var CREATE_TENANT = new api_request_1.ApiSettings("/tenants", "POST").setResponseValidator((response) => {
		const data = response.data;
		if (!validator.isNonEmptyString(data?.name) || !tenant_1.Tenant.getTenantIdFromResourceName(data?.name)) throw new error_1.FirebaseAuthError({
			...error_1.authClientErrorCode.INTERNAL_ERROR,
			message: "INTERNAL ASSERT FAILED: Unable to create tenant",
			httpResponse: (0, error_2.toHttpResponse)(response)
		});
	});
	/**
	* Utility for sending requests to Auth server that are Auth instance related. This includes user, tenant,
	* and project config management related APIs. This extends the BaseFirebaseAuthRequestHandler class and defines
	* additional tenant management related APIs.
	*/
	var AuthRequestHandler = class extends AbstractAuthRequestHandler {
		/**
		* The FirebaseAuthRequestHandler constructor used to initialize an instance using a FirebaseApp.
		*
		* @param app - The app used to fetch access tokens to sign API requests.
		* @constructor
		*/
		constructor(app) {
			super(app);
			this.authResourceUrlBuilder = new AuthResourceUrlBuilder(app, "v2", this.emulatorHostValue);
		}
		/**
		* @returns A new Auth user management resource URL builder instance.
		*/
		newAuthUrlBuilder() {
			return new AuthResourceUrlBuilder(this.app, "v1", this.emulatorHostValue);
		}
		/**
		* @returns A new project config resource URL builder instance.
		*/
		newProjectConfigUrlBuilder() {
			return new AuthResourceUrlBuilder(this.app, "v2", this.emulatorHostValue);
		}
		/**
		* Get the current project's config
		* @returns A promise that resolves with the project config information.
		*/
		getProjectConfig() {
			return this.invokeRequestHandler(this.authResourceUrlBuilder, GET_PROJECT_CONFIG, {}, {}).then((response) => {
				return response;
			});
		}
		/**
		* Update the current project's config.
		* @returns A promise that resolves with the project config information.
		*/
		updateProjectConfig(options) {
			try {
				const request = project_config_1.ProjectConfig.buildServerRequest(options);
				const updateMask = utils.generateUpdateMask(request);
				return this.invokeRequestHandler(this.authResourceUrlBuilder, UPDATE_PROJECT_CONFIG, request, { updateMask: updateMask.join(",") }).then((response) => {
					return response;
				});
			} catch (e) {
				return Promise.reject(e);
			}
		}
		/**
		* Looks up a tenant by tenant ID.
		*
		* @param tenantId - The tenant identifier of the tenant to lookup.
		* @returns A promise that resolves with the tenant information.
		*/
		getTenant(tenantId) {
			if (!validator.isNonEmptyString(tenantId)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_TENANT_ID));
			return this.invokeRequestHandler(this.authResourceUrlBuilder, GET_TENANT, {}, { tenantId }).then((response) => {
				return response;
			});
		}
		/**
		* Exports the tenants (single batch only) with a size of maxResults and starting from
		* the offset as specified by pageToken.
		*
		* @param maxResults - The page size, 1000 if undefined. This is also the maximum
		*     allowed limit.
		* @param pageToken - The next page token. If not specified, returns tenants starting
		*     without any offset. Tenants are returned in the order they were created from oldest to
		*     newest, relative to the page token offset.
		* @returns A promise that resolves with the current batch of downloaded
		*     tenants and the next page token if available. For the last page, an empty list of tenants
		*     and no page token are returned.
		*/
		listTenants(maxResults = MAX_LIST_TENANT_PAGE_SIZE, pageToken) {
			const request = {
				pageSize: maxResults,
				pageToken
			};
			if (typeof request.pageToken === "undefined") delete request.pageToken;
			return this.invokeRequestHandler(this.authResourceUrlBuilder, LIST_TENANTS, request).then((response) => {
				if (!response.tenants) {
					response.tenants = [];
					delete response.nextPageToken;
				}
				return response;
			});
		}
		/**
		* Deletes a tenant identified by a tenantId.
		*
		* @param tenantId - The identifier of the tenant to delete.
		* @returns A promise that resolves when the tenant is deleted.
		*/
		deleteTenant(tenantId) {
			if (!validator.isNonEmptyString(tenantId)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_TENANT_ID));
			return this.invokeRequestHandler(this.authResourceUrlBuilder, DELETE_TENANT, void 0, { tenantId }).then(() => {});
		}
		/**
		* Creates a new tenant with the properties provided.
		*
		* @param tenantOptions - The properties to set on the new tenant to be created.
		* @returns A promise that resolves with the newly created tenant object.
		*/
		createTenant(tenantOptions) {
			try {
				const request = tenant_1.Tenant.buildServerRequest(tenantOptions, true);
				return this.invokeRequestHandler(this.authResourceUrlBuilder, CREATE_TENANT, request).then((response) => {
					return response;
				});
			} catch (e) {
				return Promise.reject(e);
			}
		}
		/**
		* Updates an existing tenant with the properties provided.
		*
		* @param tenantId - The tenant identifier of the tenant to update.
		* @param tenantOptions - The properties to update on the existing tenant.
		* @returns A promise that resolves with the modified tenant object.
		*/
		updateTenant(tenantId, tenantOptions) {
			if (!validator.isNonEmptyString(tenantId)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_TENANT_ID));
			try {
				const request = tenant_1.Tenant.buildServerRequest(tenantOptions, false);
				const updateMask = utils.generateUpdateMask(request, ["testPhoneNumbers"]);
				return this.invokeRequestHandler(this.authResourceUrlBuilder, UPDATE_TENANT, request, {
					tenantId,
					updateMask: updateMask.join(",")
				}).then((response) => {
					return response;
				});
			} catch (e) {
				return Promise.reject(e);
			}
		}
	};
	exports.AuthRequestHandler = AuthRequestHandler;
	/**
	* Utility for sending requests to Auth server that are tenant Auth instance related. This includes user
	* management related APIs for specified tenants.
	* This extends the BaseFirebaseAuthRequestHandler class.
	*/
	var TenantAwareAuthRequestHandler = class extends AbstractAuthRequestHandler {
		/**
		* The FirebaseTenantRequestHandler constructor used to initialize an instance using a
		* FirebaseApp and a tenant ID.
		*
		* @param app - The app used to fetch access tokens to sign API requests.
		* @param tenantId - The request handler's tenant ID.
		* @param emHost - Optional emulator host override captured at init time.
		* @constructor
		*/
		constructor(app, tenantId, emHost) {
			super(app, emHost);
			this.tenantId = tenantId;
		}
		/**
		* @returns A new Auth user management resource URL builder instance.
		*/
		newAuthUrlBuilder() {
			return new TenantAwareAuthResourceUrlBuilder(this.app, "v1", this.tenantId, this.emulatorHostValue);
		}
		/**
		* @returns A new project config resource URL builder instance.
		*/
		newProjectConfigUrlBuilder() {
			return new TenantAwareAuthResourceUrlBuilder(this.app, "v2", this.tenantId, this.emulatorHostValue);
		}
		/**
		* Imports the list of users provided to Firebase Auth. This is useful when
		* migrating from an external authentication system without having to use the Firebase CLI SDK.
		* At most, 1000 users are allowed to be imported one at a time.
		* When importing a list of password users, UserImportOptions are required to be specified.
		*
		* Overrides the superclass methods by adding an additional check to match tenant IDs of
		* imported user records if present.
		*
		* @param users - The list of user records to import to Firebase Auth.
		* @param options - The user import options, required when the users provided
		*     include password credentials.
		* @returns A promise that resolves when the operation completes
		*     with the result of the import. This includes the number of successful imports, the number
		*     of failed uploads and their corresponding errors.
		*/
		uploadAccount(users, options) {
			users.forEach((user, index) => {
				if (validator.isNonEmptyString(user.tenantId) && user.tenantId !== this.tenantId) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.MISMATCHING_TENANT_ID, `UserRecord of index "${index}" has mismatching tenant ID "${user.tenantId}"`);
			});
			return super.uploadAccount(users, options);
		}
	};
	exports.TenantAwareAuthRequestHandler = TenantAwareAuthRequestHandler;
	function emulatorHost() {
		return process.env.FIREBASE_AUTH_EMULATOR_HOST;
	}
	/**
	* When true the SDK should communicate with the Auth Emulator for all API
	* calls and also produce unsigned tokens.
	*/
	function useEmulator() {
		return !!emulatorHost();
	}
}));
//#endregion
//#region node_modules/firebase-admin/lib/utils/crypto-signer.js
/*! firebase-admin v14.2.0 */
var require_crypto_signer = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2021 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.CryptoSignerErrorCode = exports.CryptoSignerError = exports.IAMSigner = exports.ServiceAccountSigner = void 0;
	exports.cryptoSignerFromApp = cryptoSignerFromApp;
	var credential_internal_1 = require_credential_internal();
	var api_request_1 = require_api_request();
	var utils = require_utils$2();
	var validator = require_validator();
	var ALGORITHM_RS256 = "RS256";
	/**
	* A CryptoSigner implementation that uses an explicitly specified service account private key to
	* sign data. Performs all operations locally, and does not make any RPC calls.
	*/
	var ServiceAccountSigner = class {
		/**
		* Creates a new CryptoSigner instance from the given service account credential.
		*
		* @param credential - A service account credential.
		*/
		constructor(credential) {
			this.credential = credential;
			this.algorithm = ALGORITHM_RS256;
			if (!credential) throw new CryptoSignerError({
				code: CryptoSignerErrorCode.INVALID_CREDENTIAL,
				message: "INTERNAL ASSERT: Must provide a service account credential to initialize ServiceAccountSigner."
			});
		}
		/**
		* @inheritDoc
		*/
		sign(buffer) {
			const sign = __require("node:crypto").createSign("RSA-SHA256");
			sign.update(buffer);
			return Promise.resolve(sign.sign(this.credential.privateKey));
		}
		/**
		* @inheritDoc
		*/
		getAccountId() {
			return Promise.resolve(this.credential.clientEmail);
		}
	};
	exports.ServiceAccountSigner = ServiceAccountSigner;
	/**
	* A CryptoSigner implementation that uses the remote IAM service to sign data. If initialized without
	* a service account ID, attempts to discover a service account ID by consulting the local Metadata
	* service. This will succeed in managed environments like Google Cloud Functions and App Engine.
	*
	* @see https://cloud.google.com/iam/reference/rest/v1/projects.serviceAccounts/signBlob
	* @see https://cloud.google.com/compute/docs/storing-retrieving-metadata
	*/
	var IAMSigner = class {
		constructor(httpClient, app) {
			this.algorithm = ALGORITHM_RS256;
			if (!httpClient) throw new CryptoSignerError({
				code: CryptoSignerErrorCode.INVALID_ARGUMENT,
				message: "INTERNAL ASSERT: Must provide a HTTP client to initialize IAMSigner."
			});
			if (app && (typeof app !== "object" || app === null || !("options" in app))) throw new CryptoSignerError({
				code: CryptoSignerErrorCode.INVALID_ARGUMENT,
				message: "INTERNAL ASSERT: Must provide a valid Firebase app instance."
			});
			this.httpClient = httpClient;
			this.app = app;
		}
		/**
		* @inheritDoc
		*/
		sign(buffer) {
			return this.getAccountId().then((serviceAccount) => {
				const request = {
					method: "POST",
					url: `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${serviceAccount}:signBlob`,
					data: { payload: buffer.toString("base64") }
				};
				return this.httpClient.send(request);
			}).then((response) => {
				return Buffer.from(response.data.signedBlob, "base64");
			}).catch((err) => {
				if (err instanceof api_request_1.RequestResponseError) throw new CryptoSignerError({
					code: CryptoSignerErrorCode.SERVER_ERROR,
					message: err.message,
					cause: err
				});
				throw err;
			});
		}
		/**
		* @inheritDoc
		*/
		async getAccountId() {
			if (validator.isNonEmptyString(this.serviceAccountId)) return this.serviceAccountId;
			if (this.app) {
				const accountId = await utils.findServiceAccountEmail(this.app);
				if (accountId) {
					this.serviceAccountId = accountId;
					return accountId;
				}
			}
			return new api_request_1.HttpClient().send({
				method: "GET",
				url: "http://metadata/computeMetadata/v1/instance/service-accounts/default/email",
				headers: { "Metadata-Flavor": "Google" }
			}).then((response) => {
				if (!response.text) throw new CryptoSignerError({
					code: CryptoSignerErrorCode.INTERNAL_ERROR,
					message: "HTTP Response missing payload"
				});
				this.serviceAccountId = response.text;
				return response.text;
			}).catch((err) => {
				throw new CryptoSignerError({
					code: CryptoSignerErrorCode.INVALID_CREDENTIAL,
					message: `Failed to determine service account. Make sure to initialize the SDK with a service account credential. Alternatively specify a service account with iam.serviceAccounts.signBlob permission. Original error: ${err}`
				});
			});
		}
	};
	exports.IAMSigner = IAMSigner;
	/**
	* Creates a new CryptoSigner instance for the given app. If the app has been initialized with a
	* service account credential, creates a ServiceAccountSigner.
	*
	* @param app - A FirebaseApp instance.
	* @returns A CryptoSigner instance.
	*/
	function cryptoSignerFromApp(app) {
		const credential = app.options.credential;
		if (credential instanceof credential_internal_1.ServiceAccountCredential) return new ServiceAccountSigner(credential);
		return new IAMSigner(new api_request_1.AuthorizedHttpClient(app), app);
	}
	/**
	* CryptoSigner error code structure.
	*
	* @param errorInfo - The error information (code and message).
	* @constructor
	*/
	var CryptoSignerError = class extends Error {
		constructor(errorInfo) {
			super(errorInfo.message);
			this.errorInfo = errorInfo;
		}
		/** @returns The error code. */
		get code() {
			return this.errorInfo.code;
		}
		/** @returns The error message. */
		get message() {
			return this.errorInfo.message;
		}
		/** @returns The error data. */
		get cause() {
			return this.errorInfo.cause;
		}
	};
	exports.CryptoSignerError = CryptoSignerError;
	/**
	* Crypto Signer error codes and their default messages.
	*/
	var CryptoSignerErrorCode = class {};
	exports.CryptoSignerErrorCode = CryptoSignerErrorCode;
	CryptoSignerErrorCode.INVALID_ARGUMENT = "invalid-argument";
	CryptoSignerErrorCode.INTERNAL_ERROR = "internal-error";
	CryptoSignerErrorCode.INVALID_CREDENTIAL = "invalid-credential";
	CryptoSignerErrorCode.SERVER_ERROR = "server-error";
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/token-generator.js
/*! firebase-admin v14.2.0 */
var require_token_generator = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2017 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.FirebaseTokenGenerator = exports.EmulatedSigner = exports.BLACKLISTED_CLAIMS = void 0;
	exports.handleCryptoSignerError = handleCryptoSignerError;
	var error_1 = require_error$1();
	var crypto_signer_1 = require_crypto_signer();
	var validator = require_validator();
	var utils_1 = require_utils$2();
	var ALGORITHM_NONE = "none";
	var ONE_HOUR_IN_SECONDS = 3600;
	exports.BLACKLISTED_CLAIMS = [
		"acr",
		"amr",
		"at_hash",
		"aud",
		"auth_time",
		"azp",
		"cnf",
		"c_hash",
		"exp",
		"iat",
		"iss",
		"jti",
		"nbf",
		"nonce"
	];
	var FIREBASE_AUDIENCE = "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit";
	/**
	* A CryptoSigner implementation that is used when communicating with the Auth emulator.
	* It produces unsigned tokens.
	*/
	var EmulatedSigner = class {
		constructor() {
			this.algorithm = ALGORITHM_NONE;
		}
		/**
		* @inheritDoc
		*/
		sign(buffer) {
			return Promise.resolve(Buffer.from(""));
		}
		/**
		* @inheritDoc
		*/
		getAccountId() {
			return Promise.resolve("firebase-auth-emulator@example.com");
		}
	};
	exports.EmulatedSigner = EmulatedSigner;
	/**
	* Class for generating different types of Firebase Auth tokens (JWTs).
	*
	* @internal
	*/
	var FirebaseTokenGenerator = class {
		/**
		* @param tenantId - The tenant ID to use for the generated Firebase Auth
		*     Custom token. If absent, then no tenant ID claim will be set in the
		*     resulting JWT.
		*/
		constructor(signer, tenantId) {
			this.tenantId = tenantId;
			if (!validator.isNonNullObject(signer)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CREDENTIAL, "INTERNAL ASSERT: Must provide a CryptoSigner to use FirebaseTokenGenerator.");
			if (typeof this.tenantId !== "undefined" && !validator.isNonEmptyString(this.tenantId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "`tenantId` argument must be a non-empty string.");
			this.signer = signer;
		}
		/**
		* Creates a new Firebase Auth Custom token.
		*
		* @param uid - The user ID to use for the generated Firebase Auth Custom token.
		* @param developerClaims - Optional developer claims to include in the generated Firebase
		*     Auth Custom token.
		* @returns A Promise fulfilled with a Firebase Auth Custom token signed with a
		*     service account key and containing the provided payload.
		*/
		createCustomToken(uid, developerClaims) {
			let errorMessage;
			if (!validator.isNonEmptyString(uid)) errorMessage = "`uid` argument must be a non-empty string uid.";
			else if (uid.length > 128) errorMessage = "`uid` argument must a uid with less than or equal to 128 characters.";
			else if (!this.isDeveloperClaimsValid_(developerClaims)) errorMessage = "`developerClaims` argument must be a valid, non-null object containing the developer claims.";
			if (errorMessage) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, errorMessage);
			const claims = {};
			if (typeof developerClaims !== "undefined") {
				for (const key in developerClaims)
 /* istanbul ignore else */
				if (Object.prototype.hasOwnProperty.call(developerClaims, key)) {
					if (exports.BLACKLISTED_CLAIMS.indexOf(key) !== -1) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `Developer claim "${key}" is reserved and cannot be specified.`);
					claims[key] = developerClaims[key];
				}
			}
			return this.signer.getAccountId().then((account) => {
				const header = {
					alg: this.signer.algorithm,
					typ: "JWT"
				};
				const iat = Math.floor(Date.now() / 1e3);
				const body = {
					aud: FIREBASE_AUDIENCE,
					iat,
					exp: iat + ONE_HOUR_IN_SECONDS,
					iss: account,
					sub: account,
					uid
				};
				if (this.tenantId) body.tenant_id = this.tenantId;
				if (Object.keys(claims).length > 0) body.claims = claims;
				const token = `${this.encodeSegment(header)}.${this.encodeSegment(body)}`;
				const signPromise = this.signer.sign(Buffer.from(token));
				return Promise.all([token, signPromise]);
			}).then(([token, signature]) => {
				return `${token}.${this.encodeSegment(signature)}`;
			}).catch((err) => {
				throw handleCryptoSignerError(err);
			});
		}
		encodeSegment(segment) {
			const buffer = segment instanceof Buffer ? segment : Buffer.from(JSON.stringify(segment));
			return (0, utils_1.toWebSafeBase64)(buffer).replace(/=+$/, "");
		}
		/**
		* Returns whether or not the provided developer claims are valid.
		*
		* @param developerClaims - Optional developer claims to validate.
		* @returns True if the provided claims are valid; otherwise, false.
		*/
		isDeveloperClaimsValid_(developerClaims) {
			if (typeof developerClaims === "undefined") return true;
			return validator.isNonNullObject(developerClaims);
		}
	};
	exports.FirebaseTokenGenerator = FirebaseTokenGenerator;
	/**
	* Creates a new FirebaseAuthError by extracting the error code, message and other relevant
	* details from a CryptoSignerError.
	*
	* @param err - The Error to convert into a FirebaseAuthError error
	* @returns A Firebase Auth error that can be returned to the user.
	*/
	function handleCryptoSignerError(err) {
		if (!(err instanceof crypto_signer_1.CryptoSignerError)) return err;
		if (err.code === crypto_signer_1.CryptoSignerErrorCode.SERVER_ERROR && validator.isNonNullObject(err.cause)) {
			const httpError = err.cause;
			const errorResponse = httpError.response.data;
			if (validator.isNonNullObject(errorResponse) && errorResponse.error) {
				const errorCode = errorResponse.error.status;
				const errorMsg = `${errorResponse.error.message}; Please refer to https://firebase.google.com/docs/auth/admin/create-custom-tokens for more details on how to use and troubleshoot this feature.`;
				return error_1.FirebaseAuthError.fromServerError(errorCode, errorMsg, httpError);
			}
			return new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "Error returned from server: " + errorResponse + ". Additionally, an internal error occurred while attempting to extract the errorcode from the error.");
		}
		return new error_1.FirebaseAuthError(mapToAuthErrorInfo(err.code), err.message);
	}
	function mapToAuthErrorInfo(code) {
		switch (code) {
			case crypto_signer_1.CryptoSignerErrorCode.INVALID_CREDENTIAL: return error_1.authClientErrorCode.INVALID_CREDENTIAL;
			case crypto_signer_1.CryptoSignerErrorCode.INVALID_ARGUMENT: return error_1.authClientErrorCode.INVALID_ARGUMENT;
			default: return error_1.authClientErrorCode.INTERNAL_ERROR;
		}
	}
}));
//#endregion
//#region node_modules/jsonwebtoken/decode.js
var require_decode = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var jws = require_jws();
	module.exports = function(jwt, options) {
		options = options || {};
		var decoded = jws.decode(jwt, options);
		if (!decoded) return null;
		var payload = decoded.payload;
		if (typeof payload === "string") try {
			var obj = JSON.parse(payload);
			if (obj !== null && typeof obj === "object") payload = obj;
		} catch (e) {}
		if (options.complete === true) return {
			header: decoded.header,
			payload,
			signature: decoded.signature
		};
		return payload;
	};
}));
//#endregion
//#region node_modules/jsonwebtoken/lib/JsonWebTokenError.js
var require_JsonWebTokenError = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var JsonWebTokenError = function(message, error) {
		Error.call(this, message);
		if (Error.captureStackTrace) Error.captureStackTrace(this, this.constructor);
		this.name = "JsonWebTokenError";
		this.message = message;
		if (error) this.inner = error;
	};
	JsonWebTokenError.prototype = Object.create(Error.prototype);
	JsonWebTokenError.prototype.constructor = JsonWebTokenError;
	module.exports = JsonWebTokenError;
}));
//#endregion
//#region node_modules/jsonwebtoken/lib/NotBeforeError.js
var require_NotBeforeError = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var JsonWebTokenError = require_JsonWebTokenError();
	var NotBeforeError = function(message, date) {
		JsonWebTokenError.call(this, message);
		this.name = "NotBeforeError";
		this.date = date;
	};
	NotBeforeError.prototype = Object.create(JsonWebTokenError.prototype);
	NotBeforeError.prototype.constructor = NotBeforeError;
	module.exports = NotBeforeError;
}));
//#endregion
//#region node_modules/jsonwebtoken/lib/TokenExpiredError.js
var require_TokenExpiredError = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var JsonWebTokenError = require_JsonWebTokenError();
	var TokenExpiredError = function(message, expiredAt) {
		JsonWebTokenError.call(this, message);
		this.name = "TokenExpiredError";
		this.expiredAt = expiredAt;
	};
	TokenExpiredError.prototype = Object.create(JsonWebTokenError.prototype);
	TokenExpiredError.prototype.constructor = TokenExpiredError;
	module.exports = TokenExpiredError;
}));
//#endregion
//#region node_modules/jsonwebtoken/lib/timespan.js
var require_timespan = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var ms = require_ms();
	module.exports = function(time, iat) {
		var timestamp = iat || Math.floor(Date.now() / 1e3);
		if (typeof time === "string") {
			var milliseconds = ms(time);
			if (typeof milliseconds === "undefined") return;
			return Math.floor(timestamp + milliseconds / 1e3);
		} else if (typeof time === "number") return timestamp + time;
		else return;
	};
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/internal/constants.js
var require_constants = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = {
		MAX_LENGTH: 256,
		MAX_SAFE_COMPONENT_LENGTH: 16,
		MAX_SAFE_BUILD_LENGTH: 250,
		MAX_SAFE_INTEGER: Number.MAX_SAFE_INTEGER || 
		/* istanbul ignore next */ 9007199254740991,
		RELEASE_TYPES: [
			"major",
			"premajor",
			"minor",
			"preminor",
			"patch",
			"prepatch",
			"prerelease"
		],
		SEMVER_SPEC_VERSION: "2.0.0",
		FLAG_INCLUDE_PRERELEASE: 1,
		FLAG_LOOSE: 2
	};
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/internal/debug.js
var require_debug = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = typeof process === "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...args) => console.error("SEMVER", ...args) : () => {};
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/internal/re.js
var require_re = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var { MAX_SAFE_COMPONENT_LENGTH, MAX_SAFE_BUILD_LENGTH, MAX_LENGTH } = require_constants();
	var debug = require_debug();
	exports = module.exports = {};
	var re = exports.re = [];
	var safeRe = exports.safeRe = [];
	var src = exports.src = [];
	var safeSrc = exports.safeSrc = [];
	var t = exports.t = {};
	var R = 0;
	var LETTERDASHNUMBER = "[a-zA-Z0-9-]";
	var safeRegexReplacements = [
		["\\s", 1],
		["\\d", MAX_LENGTH],
		[LETTERDASHNUMBER, MAX_SAFE_BUILD_LENGTH]
	];
	var makeSafeRegex = (value) => {
		for (const [token, max] of safeRegexReplacements) value = value.split(`${token}*`).join(`${token}{0,${max}}`).split(`${token}+`).join(`${token}{1,${max}}`);
		return value;
	};
	var createToken = (name, value, isGlobal) => {
		const safe = makeSafeRegex(value);
		const index = R++;
		debug(name, index, value);
		t[name] = index;
		src[index] = value;
		safeSrc[index] = safe;
		re[index] = new RegExp(value, isGlobal ? "g" : void 0);
		safeRe[index] = new RegExp(safe, isGlobal ? "g" : void 0);
	};
	createToken("NUMERICIDENTIFIER", "0|[1-9]\\d*");
	createToken("NUMERICIDENTIFIERLOOSE", "\\d+");
	createToken("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${LETTERDASHNUMBER}*`);
	createToken("MAINVERSION", `(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})`);
	createToken("MAINVERSIONLOOSE", `(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})`);
	createToken("PRERELEASEIDENTIFIER", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIER]})`);
	createToken("PRERELEASEIDENTIFIERLOOSE", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIERLOOSE]})`);
	createToken("PRERELEASE", `(?:-(${src[t.PRERELEASEIDENTIFIER]}(?:\\.${src[t.PRERELEASEIDENTIFIER]})*))`);
	createToken("PRERELEASELOOSE", `(?:-?(${src[t.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${src[t.PRERELEASEIDENTIFIERLOOSE]})*))`);
	createToken("BUILDIDENTIFIER", `${LETTERDASHNUMBER}+`);
	createToken("BUILD", `(?:\\+(${src[t.BUILDIDENTIFIER]}(?:\\.${src[t.BUILDIDENTIFIER]})*))`);
	createToken("FULLPLAIN", `v?${src[t.MAINVERSION]}${src[t.PRERELEASE]}?${src[t.BUILD]}?`);
	createToken("FULL", `^${src[t.FULLPLAIN]}$`);
	createToken("LOOSEPLAIN", `[v=\\s]*${src[t.MAINVERSIONLOOSE]}${src[t.PRERELEASELOOSE]}?${src[t.BUILD]}?`);
	createToken("LOOSE", `^${src[t.LOOSEPLAIN]}$`);
	createToken("GTLT", "((?:<|>)?=?)");
	createToken("XRANGEIDENTIFIERLOOSE", `${src[t.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`);
	createToken("XRANGEIDENTIFIER", `${src[t.NUMERICIDENTIFIER]}|x|X|\\*`);
	createToken("XRANGEPLAIN", `[v=\\s]*(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:${src[t.PRERELEASE]})?${src[t.BUILD]}?)?)?`);
	createToken("XRANGEPLAINLOOSE", `[v=\\s]*(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:${src[t.PRERELEASELOOSE]})?${src[t.BUILD]}?)?)?`);
	createToken("XRANGE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAIN]}$`);
	createToken("XRANGELOOSE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAINLOOSE]}$`);
	createToken("COERCEPLAIN", `(^|[^\\d])(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}})(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?`);
	createToken("COERCE", `${src[t.COERCEPLAIN]}(?:$|[^\\d])`);
	createToken("COERCEFULL", src[t.COERCEPLAIN] + `(?:${src[t.PRERELEASE]})?(?:${src[t.BUILD]})?(?:$|[^\\d])`);
	createToken("COERCERTL", src[t.COERCE], true);
	createToken("COERCERTLFULL", src[t.COERCEFULL], true);
	createToken("LONETILDE", "(?:~>?)");
	createToken("TILDETRIM", `(\\s*)${src[t.LONETILDE]}\\s+`, true);
	exports.tildeTrimReplace = "$1~";
	createToken("TILDE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAIN]}$`);
	createToken("TILDELOOSE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAINLOOSE]}$`);
	createToken("LONECARET", "(?:\\^)");
	createToken("CARETTRIM", `(\\s*)${src[t.LONECARET]}\\s+`, true);
	exports.caretTrimReplace = "$1^";
	createToken("CARET", `^${src[t.LONECARET]}${src[t.XRANGEPLAIN]}$`);
	createToken("CARETLOOSE", `^${src[t.LONECARET]}${src[t.XRANGEPLAINLOOSE]}$`);
	createToken("COMPARATORLOOSE", `^${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]})$|^$`);
	createToken("COMPARATOR", `^${src[t.GTLT]}\\s*(${src[t.FULLPLAIN]})$|^$`);
	createToken("COMPARATORTRIM", `(\\s*)${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]}|${src[t.XRANGEPLAIN]})`, true);
	exports.comparatorTrimReplace = "$1$2$3";
	createToken("HYPHENRANGE", `^\\s*(${src[t.XRANGEPLAIN]})\\s+-\\s+(${src[t.XRANGEPLAIN]})\\s*$`);
	createToken("HYPHENRANGELOOSE", `^\\s*(${src[t.XRANGEPLAINLOOSE]})\\s+-\\s+(${src[t.XRANGEPLAINLOOSE]})\\s*$`);
	createToken("STAR", "(<|>)?=?\\s*\\*");
	createToken("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$");
	createToken("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/internal/parse-options.js
var require_parse_options = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var looseOption = Object.freeze({ loose: true });
	var emptyOpts = Object.freeze({});
	var parseOptions = (options) => {
		if (!options) return emptyOpts;
		if (typeof options !== "object") return looseOption;
		return options;
	};
	module.exports = parseOptions;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/internal/identifiers.js
var require_identifiers = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var numeric = /^[0-9]+$/;
	var compareIdentifiers = (a, b) => {
		if (typeof a === "number" && typeof b === "number") return a === b ? 0 : a < b ? -1 : 1;
		const anum = numeric.test(a);
		const bnum = numeric.test(b);
		if (anum && bnum) {
			a = +a;
			b = +b;
		}
		return a === b ? 0 : anum && !bnum ? -1 : bnum && !anum ? 1 : a < b ? -1 : 1;
	};
	var rcompareIdentifiers = (a, b) => compareIdentifiers(b, a);
	module.exports = {
		compareIdentifiers,
		rcompareIdentifiers
	};
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/classes/semver.js
var require_semver$1 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var debug = require_debug();
	var { MAX_LENGTH, MAX_SAFE_INTEGER } = require_constants();
	var { safeRe: re, t } = require_re();
	var parseOptions = require_parse_options();
	var { compareIdentifiers } = require_identifiers();
	var isPrereleaseIdentifier = (prerelease, identifier) => {
		const identifiers = identifier.split(".");
		if (identifiers.length > prerelease.length) return false;
		for (let i = 0; i < identifiers.length; i++) if (compareIdentifiers(prerelease[i], identifiers[i]) !== 0) return false;
		return true;
	};
	module.exports = class SemVer {
		constructor(version, options) {
			options = parseOptions(options);
			if (version instanceof SemVer) if (version.loose === !!options.loose && version.includePrerelease === !!options.includePrerelease) return version;
			else version = version.version;
			else if (typeof version !== "string") throw new TypeError(`Invalid version. Must be a string. Got type "${typeof version}".`);
			if (version.length > MAX_LENGTH) throw new TypeError(`version is longer than ${MAX_LENGTH} characters`);
			debug("SemVer", version, options);
			this.options = options;
			this.loose = !!options.loose;
			this.includePrerelease = !!options.includePrerelease;
			const m = version.trim().match(options.loose ? re[t.LOOSE] : re[t.FULL]);
			if (!m) throw new TypeError(`Invalid Version: ${version}`);
			this.raw = version;
			this.major = +m[1];
			this.minor = +m[2];
			this.patch = +m[3];
			if (this.major > MAX_SAFE_INTEGER || this.major < 0) throw new TypeError("Invalid major version");
			if (this.minor > MAX_SAFE_INTEGER || this.minor < 0) throw new TypeError("Invalid minor version");
			if (this.patch > MAX_SAFE_INTEGER || this.patch < 0) throw new TypeError("Invalid patch version");
			if (!m[4]) this.prerelease = [];
			else this.prerelease = m[4].split(".").map((id) => {
				if (/^[0-9]+$/.test(id)) {
					const num = +id;
					if (num >= 0 && num < MAX_SAFE_INTEGER) return num;
				}
				return id;
			});
			this.build = m[5] ? m[5].split(".") : [];
			this.format();
		}
		format() {
			this.version = `${this.major}.${this.minor}.${this.patch}`;
			if (this.prerelease.length) this.version += `-${this.prerelease.join(".")}`;
			return this.version;
		}
		toString() {
			return this.version;
		}
		compare(other) {
			debug("SemVer.compare", this.version, this.options, other);
			if (!(other instanceof SemVer)) {
				if (typeof other === "string" && other === this.version) return 0;
				other = new SemVer(other, this.options);
			}
			if (other.version === this.version) return 0;
			return this.compareMain(other) || this.comparePre(other);
		}
		compareMain(other) {
			if (!(other instanceof SemVer)) other = new SemVer(other, this.options);
			if (this.major < other.major) return -1;
			if (this.major > other.major) return 1;
			if (this.minor < other.minor) return -1;
			if (this.minor > other.minor) return 1;
			if (this.patch < other.patch) return -1;
			if (this.patch > other.patch) return 1;
			return 0;
		}
		comparePre(other) {
			if (!(other instanceof SemVer)) other = new SemVer(other, this.options);
			if (this.prerelease.length && !other.prerelease.length) return -1;
			else if (!this.prerelease.length && other.prerelease.length) return 1;
			else if (!this.prerelease.length && !other.prerelease.length) return 0;
			let i = 0;
			do {
				const a = this.prerelease[i];
				const b = other.prerelease[i];
				debug("prerelease compare", i, a, b);
				if (a === void 0 && b === void 0) return 0;
				else if (b === void 0) return 1;
				else if (a === void 0) return -1;
				else if (a === b) continue;
				else return compareIdentifiers(a, b);
			} while (++i);
		}
		compareBuild(other) {
			if (!(other instanceof SemVer)) other = new SemVer(other, this.options);
			let i = 0;
			do {
				const a = this.build[i];
				const b = other.build[i];
				debug("build compare", i, a, b);
				if (a === void 0 && b === void 0) return 0;
				else if (b === void 0) return 1;
				else if (a === void 0) return -1;
				else if (a === b) continue;
				else return compareIdentifiers(a, b);
			} while (++i);
		}
		inc(release, identifier, identifierBase) {
			if (release.startsWith("pre")) {
				if (!identifier && identifierBase === false) throw new Error("invalid increment argument: identifier is empty");
				if (identifier) {
					const match = `-${identifier}`.match(this.options.loose ? re[t.PRERELEASELOOSE] : re[t.PRERELEASE]);
					if (!match || match[1] !== identifier) throw new Error(`invalid identifier: ${identifier}`);
				}
			}
			switch (release) {
				case "premajor":
					this.prerelease.length = 0;
					this.patch = 0;
					this.minor = 0;
					this.major++;
					this.inc("pre", identifier, identifierBase);
					break;
				case "preminor":
					this.prerelease.length = 0;
					this.patch = 0;
					this.minor++;
					this.inc("pre", identifier, identifierBase);
					break;
				case "prepatch":
					this.prerelease.length = 0;
					this.inc("patch", identifier, identifierBase);
					this.inc("pre", identifier, identifierBase);
					break;
				case "prerelease":
					if (this.prerelease.length === 0) this.inc("patch", identifier, identifierBase);
					this.inc("pre", identifier, identifierBase);
					break;
				case "release":
					if (this.prerelease.length === 0) throw new Error(`version ${this.raw} is not a prerelease`);
					this.prerelease.length = 0;
					break;
				case "major":
					if (this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) this.major++;
					this.minor = 0;
					this.patch = 0;
					this.prerelease = [];
					break;
				case "minor":
					if (this.patch !== 0 || this.prerelease.length === 0) this.minor++;
					this.patch = 0;
					this.prerelease = [];
					break;
				case "patch":
					if (this.prerelease.length === 0) this.patch++;
					this.prerelease = [];
					break;
				case "pre": {
					const base = Number(identifierBase) ? 1 : 0;
					if (this.prerelease.length === 0) this.prerelease = [base];
					else {
						let i = this.prerelease.length;
						while (--i >= 0) if (typeof this.prerelease[i] === "number") {
							this.prerelease[i]++;
							i = -2;
						}
						if (i === -1) {
							if (identifier === this.prerelease.join(".") && identifierBase === false) throw new Error("invalid increment argument: identifier already exists");
							this.prerelease.push(base);
						}
					}
					if (identifier) {
						let prerelease = [identifier, base];
						if (identifierBase === false) prerelease = [identifier];
						if (isPrereleaseIdentifier(this.prerelease, identifier)) {
							const prereleaseBase = this.prerelease[identifier.split(".").length];
							if (isNaN(prereleaseBase)) this.prerelease = prerelease;
						} else this.prerelease = prerelease;
					}
					break;
				}
				default: throw new Error(`invalid increment argument: ${release}`);
			}
			this.raw = this.format();
			if (this.build.length) this.raw += `+${this.build.join(".")}`;
			return this;
		}
	};
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/parse.js
var require_parse = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var SemVer = require_semver$1();
	var parse = (version, options, throwErrors = false) => {
		if (version instanceof SemVer) return version;
		try {
			return new SemVer(version, options);
		} catch (er) {
			if (!throwErrors) return null;
			throw er;
		}
	};
	module.exports = parse;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/valid.js
var require_valid$1 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var parse = require_parse();
	var valid = (version, options) => {
		const v = parse(version, options);
		return v ? v.version : null;
	};
	module.exports = valid;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/clean.js
var require_clean = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var parse = require_parse();
	var clean = (version, options) => {
		const s = parse(version.trim().replace(/^[=v]+/, ""), options);
		return s ? s.version : null;
	};
	module.exports = clean;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/inc.js
var require_inc = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var SemVer = require_semver$1();
	var inc = (version, release, options, identifier, identifierBase) => {
		if (typeof options === "string") {
			identifierBase = identifier;
			identifier = options;
			options = void 0;
		}
		try {
			return new SemVer(version instanceof SemVer ? version.version : version, options).inc(release, identifier, identifierBase).version;
		} catch (er) {
			return null;
		}
	};
	module.exports = inc;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/diff.js
var require_diff = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var parse = require_parse();
	var diff = (version1, version2) => {
		const v1 = parse(version1, null, true);
		const v2 = parse(version2, null, true);
		const comparison = v1.compare(v2);
		if (comparison === 0) return null;
		const v1Higher = comparison > 0;
		const highVersion = v1Higher ? v1 : v2;
		const lowVersion = v1Higher ? v2 : v1;
		const highHasPre = !!highVersion.prerelease.length;
		if (!!lowVersion.prerelease.length && !highHasPre) {
			if (!lowVersion.patch && !lowVersion.minor) return "major";
			if (lowVersion.compareMain(highVersion) === 0) {
				if (lowVersion.minor && !lowVersion.patch) return "minor";
				return "patch";
			}
		}
		const prefix = highHasPre ? "pre" : "";
		if (v1.major !== v2.major) return prefix + "major";
		if (v1.minor !== v2.minor) return prefix + "minor";
		if (v1.patch !== v2.patch) return prefix + "patch";
		return "prerelease";
	};
	module.exports = diff;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/major.js
var require_major = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var SemVer = require_semver$1();
	var major = (a, loose) => new SemVer(a, loose).major;
	module.exports = major;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/minor.js
var require_minor = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var SemVer = require_semver$1();
	var minor = (a, loose) => new SemVer(a, loose).minor;
	module.exports = minor;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/patch.js
var require_patch = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var SemVer = require_semver$1();
	var patch = (a, loose) => new SemVer(a, loose).patch;
	module.exports = patch;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/prerelease.js
var require_prerelease = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var parse = require_parse();
	var prerelease = (version, options) => {
		const parsed = parse(version, options);
		return parsed && parsed.prerelease.length ? parsed.prerelease : null;
	};
	module.exports = prerelease;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/compare.js
var require_compare = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var SemVer = require_semver$1();
	var compare = (a, b, loose) => new SemVer(a, loose).compare(new SemVer(b, loose));
	module.exports = compare;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/rcompare.js
var require_rcompare = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var compare = require_compare();
	var rcompare = (a, b, loose) => compare(b, a, loose);
	module.exports = rcompare;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/compare-loose.js
var require_compare_loose = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var compare = require_compare();
	var compareLoose = (a, b) => compare(a, b, true);
	module.exports = compareLoose;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/compare-build.js
var require_compare_build = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var SemVer = require_semver$1();
	var compareBuild = (a, b, loose) => {
		const versionA = new SemVer(a, loose);
		const versionB = new SemVer(b, loose);
		return versionA.compare(versionB) || versionA.compareBuild(versionB);
	};
	module.exports = compareBuild;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/sort.js
var require_sort = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var compareBuild = require_compare_build();
	var sort = (list, loose) => list.sort((a, b) => compareBuild(a, b, loose));
	module.exports = sort;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/rsort.js
var require_rsort = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var compareBuild = require_compare_build();
	var rsort = (list, loose) => list.sort((a, b) => compareBuild(b, a, loose));
	module.exports = rsort;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/gt.js
var require_gt = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var compare = require_compare();
	var gt = (a, b, loose) => compare(a, b, loose) > 0;
	module.exports = gt;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/lt.js
var require_lt = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var compare = require_compare();
	var lt = (a, b, loose) => compare(a, b, loose) < 0;
	module.exports = lt;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/eq.js
var require_eq = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var compare = require_compare();
	var eq = (a, b, loose) => compare(a, b, loose) === 0;
	module.exports = eq;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/neq.js
var require_neq = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var compare = require_compare();
	var neq = (a, b, loose) => compare(a, b, loose) !== 0;
	module.exports = neq;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/gte.js
var require_gte = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var compare = require_compare();
	var gte = (a, b, loose) => compare(a, b, loose) >= 0;
	module.exports = gte;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/lte.js
var require_lte = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var compare = require_compare();
	var lte = (a, b, loose) => compare(a, b, loose) <= 0;
	module.exports = lte;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/cmp.js
var require_cmp = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var eq = require_eq();
	var neq = require_neq();
	var gt = require_gt();
	var gte = require_gte();
	var lt = require_lt();
	var lte = require_lte();
	var cmp = (a, op, b, loose) => {
		switch (op) {
			case "===":
				if (typeof a === "object") a = a.version;
				if (typeof b === "object") b = b.version;
				return a === b;
			case "!==":
				if (typeof a === "object") a = a.version;
				if (typeof b === "object") b = b.version;
				return a !== b;
			case "":
			case "=":
			case "==": return eq(a, b, loose);
			case "!=": return neq(a, b, loose);
			case ">": return gt(a, b, loose);
			case ">=": return gte(a, b, loose);
			case "<": return lt(a, b, loose);
			case "<=": return lte(a, b, loose);
			default: throw new TypeError(`Invalid operator: ${op}`);
		}
	};
	module.exports = cmp;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/coerce.js
var require_coerce = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var SemVer = require_semver$1();
	var parse = require_parse();
	var { safeRe: re, t } = require_re();
	var coerce = (version, options) => {
		if (version instanceof SemVer) return version;
		if (typeof version === "number") version = String(version);
		if (typeof version !== "string") return null;
		options = options || {};
		let match = null;
		if (!options.rtl) match = version.match(options.includePrerelease ? re[t.COERCEFULL] : re[t.COERCE]);
		else {
			const coerceRtlRegex = options.includePrerelease ? re[t.COERCERTLFULL] : re[t.COERCERTL];
			let next;
			while ((next = coerceRtlRegex.exec(version)) && (!match || match.index + match[0].length !== version.length)) {
				if (!match || next.index + next[0].length !== match.index + match[0].length) match = next;
				coerceRtlRegex.lastIndex = next.index + next[1].length + next[2].length;
			}
			coerceRtlRegex.lastIndex = -1;
		}
		if (match === null) return null;
		const major = match[2];
		return parse(`${major}.${match[3] || "0"}.${match[4] || "0"}${options.includePrerelease && match[5] ? `-${match[5]}` : ""}${options.includePrerelease && match[6] ? `+${match[6]}` : ""}`, options);
	};
	module.exports = coerce;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/truncate.js
var require_truncate = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var parse = require_parse();
	var constants = require_constants();
	var SemVer = require_semver$1();
	var truncate = (version, truncation, options) => {
		if (!constants.RELEASE_TYPES.includes(truncation)) return null;
		const clonedVersion = cloneInputVersion(version, options);
		return clonedVersion && doTruncation(clonedVersion, truncation);
	};
	var cloneInputVersion = (version, options) => {
		return parse(version instanceof SemVer ? version.version : version, options);
	};
	var doTruncation = (version, truncation) => {
		if (isPrerelease(truncation)) return version.version;
		version.prerelease = [];
		switch (truncation) {
			case "major":
				version.minor = 0;
				version.patch = 0;
				break;
			case "minor": version.patch = 0;
		}
		return version.format();
	};
	var isPrerelease = (type) => {
		return type.startsWith("pre");
	};
	module.exports = truncate;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/internal/lrucache.js
var require_lrucache = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var LRUCache = class {
		constructor() {
			this.max = 1e3;
			this.map = /* @__PURE__ */ new Map();
		}
		get(key) {
			const value = this.map.get(key);
			if (value === void 0) return;
			else {
				this.map.delete(key);
				this.map.set(key, value);
				return value;
			}
		}
		delete(key) {
			return this.map.delete(key);
		}
		set(key, value) {
			if (!this.delete(key) && value !== void 0) {
				if (this.map.size >= this.max) {
					const firstKey = this.map.keys().next().value;
					this.delete(firstKey);
				}
				this.map.set(key, value);
			}
			return this;
		}
	};
	module.exports = LRUCache;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/classes/range.js
var require_range = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var SPACE_CHARACTERS = /\s+/g;
	module.exports = class Range {
		constructor(range, options) {
			options = parseOptions(options);
			if (range instanceof Range) if (range.loose === !!options.loose && range.includePrerelease === !!options.includePrerelease) return range;
			else return new Range(range.raw, options);
			if (range instanceof Comparator) {
				this.raw = range.value;
				this.set = [[range]];
				this.formatted = void 0;
				return this;
			}
			this.options = options;
			this.loose = !!options.loose;
			this.includePrerelease = !!options.includePrerelease;
			this.raw = range.trim().replace(SPACE_CHARACTERS, " ");
			this.set = this.raw.split("||").map((r) => this.parseRange(r.trim())).filter((c) => c.length);
			if (!this.set.length) throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
			if (this.set.length > 1) {
				const first = this.set[0];
				this.set = this.set.filter((c) => !isNullSet(c[0]));
				if (this.set.length === 0) this.set = [first];
				else if (this.set.length > 1) {
					for (const c of this.set) if (c.length === 1 && isAny(c[0])) {
						this.set = [c];
						break;
					}
				}
			}
			this.formatted = void 0;
		}
		get range() {
			if (this.formatted === void 0) {
				this.formatted = "";
				for (let i = 0; i < this.set.length; i++) {
					if (i > 0) this.formatted += "||";
					const comps = this.set[i];
					for (let k = 0; k < comps.length; k++) {
						if (k > 0) this.formatted += " ";
						this.formatted += comps[k].toString().trim();
					}
				}
			}
			return this.formatted;
		}
		format() {
			return this.range;
		}
		toString() {
			return this.range;
		}
		parseRange(range) {
			range = range.replace(BUILDSTRIPRE, "");
			const memoKey = ((this.options.includePrerelease && FLAG_INCLUDE_PRERELEASE) | (this.options.loose && FLAG_LOOSE)) + ":" + range;
			const cached = cache.get(memoKey);
			if (cached) return cached;
			const loose = this.options.loose;
			const hr = loose ? re[t.HYPHENRANGELOOSE] : re[t.HYPHENRANGE];
			range = range.replace(hr, hyphenReplace(this.options.includePrerelease));
			debug("hyphen replace", range);
			range = range.replace(re[t.COMPARATORTRIM], comparatorTrimReplace);
			debug("comparator trim", range);
			range = range.replace(re[t.TILDETRIM], tildeTrimReplace);
			debug("tilde trim", range);
			range = range.replace(re[t.CARETTRIM], caretTrimReplace);
			debug("caret trim", range);
			let rangeList = range.split(" ").map((comp) => parseComparator(comp, this.options)).join(" ").split(/\s+/).map((comp) => replaceGTE0(comp, this.options));
			if (loose) rangeList = rangeList.filter((comp) => {
				debug("loose invalid filter", comp, this.options);
				return !!comp.match(re[t.COMPARATORLOOSE]);
			});
			debug("range list", rangeList);
			const rangeMap = /* @__PURE__ */ new Map();
			const comparators = rangeList.map((comp) => new Comparator(comp, this.options));
			for (const comp of comparators) {
				if (isNullSet(comp)) return [comp];
				rangeMap.set(comp.value, comp);
			}
			if (rangeMap.size > 1 && rangeMap.has("")) rangeMap.delete("");
			const result = [...rangeMap.values()];
			cache.set(memoKey, result);
			return result;
		}
		intersects(range, options) {
			if (!(range instanceof Range)) throw new TypeError("a Range is required");
			return this.set.some((thisComparators) => {
				return isSatisfiable(thisComparators, options) && range.set.some((rangeComparators) => {
					return isSatisfiable(rangeComparators, options) && thisComparators.every((thisComparator) => {
						return rangeComparators.every((rangeComparator) => {
							return thisComparator.intersects(rangeComparator, options);
						});
					});
				});
			});
		}
		test(version) {
			if (!version) return false;
			if (typeof version === "string") try {
				version = new SemVer(version, this.options);
			} catch (er) {
				return false;
			}
			for (let i = 0; i < this.set.length; i++) if (testSet(this.set[i], version, this.options)) return true;
			return false;
		}
	};
	var cache = new (require_lrucache())();
	var parseOptions = require_parse_options();
	var Comparator = require_comparator();
	var debug = require_debug();
	var SemVer = require_semver$1();
	var { safeRe: re, src, t, comparatorTrimReplace, tildeTrimReplace, caretTrimReplace } = require_re();
	var { FLAG_INCLUDE_PRERELEASE, FLAG_LOOSE } = require_constants();
	var BUILDSTRIPRE = new RegExp(src[t.BUILD], "g");
	var isNullSet = (c) => c.value === "<0.0.0-0";
	var isAny = (c) => c.value === "";
	var isSatisfiable = (comparators, options) => {
		let result = true;
		const remainingComparators = comparators.slice();
		let testComparator = remainingComparators.pop();
		while (result && remainingComparators.length) {
			result = remainingComparators.every((otherComparator) => {
				return testComparator.intersects(otherComparator, options);
			});
			testComparator = remainingComparators.pop();
		}
		return result;
	};
	var parseComparator = (comp, options) => {
		comp = comp.replace(re[t.BUILD], "");
		debug("comp", comp, options);
		comp = replaceCarets(comp, options);
		debug("caret", comp);
		comp = replaceTildes(comp, options);
		debug("tildes", comp);
		comp = replaceXRanges(comp, options);
		debug("xrange", comp);
		comp = replaceStars(comp, options);
		debug("stars", comp);
		return comp;
	};
	var isX = (id) => !id || id.toLowerCase() === "x" || id === "*";
	var invalidXRangeOrder = (M, m, p) => isX(M) && !isX(m) || isX(m) && p && !isX(p);
	var replaceTildes = (comp, options) => {
		return comp.trim().split(/\s+/).map((c) => replaceTilde(c, options)).join(" ");
	};
	var replaceTilde = (comp, options) => {
		const r = options.loose ? re[t.TILDELOOSE] : re[t.TILDE];
		const z = options.includePrerelease ? "-0" : "";
		return comp.replace(r, (_, M, m, p, pr) => {
			debug("tilde", comp, _, M, m, p, pr);
			let ret;
			if (isX(M)) ret = "";
			else if (isX(m)) ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
			else if (isX(p)) ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
			else if (pr) {
				debug("replaceTilde pr", pr);
				ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
			} else ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
			debug("tilde return", ret);
			return ret;
		});
	};
	var replaceCarets = (comp, options) => {
		return comp.trim().split(/\s+/).map((c) => replaceCaret(c, options)).join(" ");
	};
	var replaceCaret = (comp, options) => {
		debug("caret", comp, options);
		const r = options.loose ? re[t.CARETLOOSE] : re[t.CARET];
		const z = options.includePrerelease ? "-0" : "";
		return comp.replace(r, (_, M, m, p, pr) => {
			debug("caret", comp, _, M, m, p, pr);
			let ret;
			if (isX(M)) ret = "";
			else if (isX(m)) ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
			else if (isX(p)) if (M === "0") ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
			else ret = `>=${M}.${m}.0${z} <${+M + 1}.0.0-0`;
			else if (pr) {
				debug("replaceCaret pr", pr);
				if (M === "0") if (m === "0") ret = `>=${M}.${m}.${p}-${pr} <${M}.${m}.${+p + 1}-0`;
				else ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
				else ret = `>=${M}.${m}.${p}-${pr} <${+M + 1}.0.0-0`;
			} else {
				debug("no pr");
				if (M === "0") if (m === "0") ret = `>=${M}.${m}.${p} <${M}.${m}.${+p + 1}-0`;
				else ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
				else ret = `>=${M}.${m}.${p} <${+M + 1}.0.0-0`;
			}
			debug("caret return", ret);
			return ret;
		});
	};
	var replaceXRanges = (comp, options) => {
		debug("replaceXRanges", comp, options);
		return comp.split(/\s+/).map((c) => replaceXRange(c, options)).join(" ");
	};
	var replaceXRange = (comp, options) => {
		comp = comp.trim();
		const r = options.loose ? re[t.XRANGELOOSE] : re[t.XRANGE];
		return comp.replace(r, (ret, gtlt, M, m, p, pr) => {
			debug("xRange", comp, ret, gtlt, M, m, p, pr);
			if (invalidXRangeOrder(M, m, p)) return comp;
			const xM = isX(M);
			const xm = xM || isX(m);
			const xp = xm || isX(p);
			const anyX = xp;
			if (gtlt === "=" && anyX) gtlt = "";
			pr = options.includePrerelease ? "-0" : "";
			if (xM) if (gtlt === ">" || gtlt === "<") ret = "<0.0.0-0";
			else ret = "*";
			else if (gtlt && anyX) {
				if (xm) m = 0;
				p = 0;
				if (gtlt === ">") {
					gtlt = ">=";
					if (xm) {
						M = +M + 1;
						m = 0;
						p = 0;
					} else {
						m = +m + 1;
						p = 0;
					}
				} else if (gtlt === "<=") {
					gtlt = "<";
					if (xm) M = +M + 1;
					else m = +m + 1;
				}
				if (gtlt === "<") pr = "-0";
				ret = `${gtlt + M}.${m}.${p}${pr}`;
			} else if (xm) ret = `>=${M}.0.0${pr} <${+M + 1}.0.0-0`;
			else if (xp) ret = `>=${M}.${m}.0${pr} <${M}.${+m + 1}.0-0`;
			debug("xRange return", ret);
			return ret;
		});
	};
	var replaceStars = (comp, options) => {
		debug("replaceStars", comp, options);
		return comp.trim().replace(re[t.STAR], "");
	};
	var replaceGTE0 = (comp, options) => {
		debug("replaceGTE0", comp, options);
		return comp.trim().replace(re[options.includePrerelease ? t.GTE0PRE : t.GTE0], "");
	};
	var hyphenReplace = (incPr) => ($0, from, fM, fm, fp, fpr, fb, to, tM, tm, tp, tpr) => {
		if (isX(fM)) from = "";
		else if (isX(fm)) from = `>=${fM}.0.0${incPr ? "-0" : ""}`;
		else if (isX(fp)) from = `>=${fM}.${fm}.0${incPr ? "-0" : ""}`;
		else if (fpr) from = `>=${from}`;
		else from = `>=${from}${incPr ? "-0" : ""}`;
		if (isX(tM)) to = "";
		else if (isX(tm)) to = `<${+tM + 1}.0.0-0`;
		else if (isX(tp)) to = `<${tM}.${+tm + 1}.0-0`;
		else if (tpr) to = `<=${tM}.${tm}.${tp}-${tpr}`;
		else if (incPr) to = `<${tM}.${tm}.${+tp + 1}-0`;
		else to = `<=${to}`;
		return `${from} ${to}`.trim();
	};
	var testSet = (set, version, options) => {
		for (let i = 0; i < set.length; i++) if (!set[i].test(version)) return false;
		if (version.prerelease.length && !options.includePrerelease) {
			for (let i = 0; i < set.length; i++) {
				debug(set[i].semver);
				if (set[i].semver === Comparator.ANY) continue;
				if (set[i].semver.prerelease.length > 0) {
					const allowed = set[i].semver;
					if (allowed.major === version.major && allowed.minor === version.minor && allowed.patch === version.patch) return true;
				}
			}
			return false;
		}
		return true;
	};
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/classes/comparator.js
var require_comparator = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var ANY = Symbol("SemVer ANY");
	module.exports = class Comparator {
		static get ANY() {
			return ANY;
		}
		constructor(comp, options) {
			options = parseOptions(options);
			if (comp instanceof Comparator) if (comp.loose === !!options.loose) return comp;
			else comp = comp.value;
			comp = comp.trim().split(/\s+/).join(" ");
			debug("comparator", comp, options);
			this.options = options;
			this.loose = !!options.loose;
			this.parse(comp);
			if (this.semver === ANY) this.value = "";
			else this.value = this.operator + this.semver.version;
			debug("comp", this);
		}
		parse(comp) {
			const r = this.options.loose ? re[t.COMPARATORLOOSE] : re[t.COMPARATOR];
			const m = comp.match(r);
			if (!m) throw new TypeError(`Invalid comparator: ${comp}`);
			this.operator = m[1] !== void 0 ? m[1] : "";
			if (this.operator === "=") this.operator = "";
			if (!m[2]) this.semver = ANY;
			else this.semver = new SemVer(m[2], this.options.loose);
		}
		toString() {
			return this.value;
		}
		test(version) {
			debug("Comparator.test", version, this.options.loose);
			if (this.semver === ANY || version === ANY) return true;
			if (typeof version === "string") try {
				version = new SemVer(version, this.options);
			} catch (er) {
				return false;
			}
			return cmp(version, this.operator, this.semver, this.options);
		}
		intersects(comp, options) {
			if (!(comp instanceof Comparator)) throw new TypeError("a Comparator is required");
			if (this.operator === "") {
				if (this.value === "") return true;
				return new Range(comp.value, options).test(this.value);
			} else if (comp.operator === "") {
				if (comp.value === "") return true;
				return new Range(this.value, options).test(comp.semver);
			}
			options = parseOptions(options);
			if (options.includePrerelease && (this.value === "<0.0.0-0" || comp.value === "<0.0.0-0")) return false;
			if (!options.includePrerelease && (this.value.startsWith("<0.0.0") || comp.value.startsWith("<0.0.0"))) return false;
			if (this.operator.startsWith(">") && comp.operator.startsWith(">")) return true;
			if (this.operator.startsWith("<") && comp.operator.startsWith("<")) return true;
			if (this.semver.version === comp.semver.version && this.operator.includes("=") && comp.operator.includes("=")) return true;
			if (cmp(this.semver, "<", comp.semver, options) && this.operator.startsWith(">") && comp.operator.startsWith("<")) return true;
			if (cmp(this.semver, ">", comp.semver, options) && this.operator.startsWith("<") && comp.operator.startsWith(">")) return true;
			return false;
		}
	};
	var parseOptions = require_parse_options();
	var { safeRe: re, t } = require_re();
	var cmp = require_cmp();
	var debug = require_debug();
	var SemVer = require_semver$1();
	var Range = require_range();
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/functions/satisfies.js
var require_satisfies = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Range = require_range();
	var satisfies = (version, range, options) => {
		try {
			range = new Range(range, options);
		} catch (er) {
			return false;
		}
		return range.test(version);
	};
	module.exports = satisfies;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/ranges/to-comparators.js
var require_to_comparators = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Range = require_range();
	var toComparators = (range, options) => new Range(range, options).set.map((comp) => comp.map((c) => c.value).join(" ").trim().split(" "));
	module.exports = toComparators;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/ranges/max-satisfying.js
var require_max_satisfying = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var SemVer = require_semver$1();
	var Range = require_range();
	var maxSatisfying = (versions, range, options) => {
		let max = null;
		let maxSV = null;
		let rangeObj = null;
		try {
			rangeObj = new Range(range, options);
		} catch (er) {
			return null;
		}
		versions.forEach((v) => {
			if (rangeObj.test(v)) {
				if (!max || maxSV.compare(v) === -1) {
					max = v;
					maxSV = new SemVer(max, options);
				}
			}
		});
		return max;
	};
	module.exports = maxSatisfying;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/ranges/min-satisfying.js
var require_min_satisfying = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var SemVer = require_semver$1();
	var Range = require_range();
	var minSatisfying = (versions, range, options) => {
		let min = null;
		let minSV = null;
		let rangeObj = null;
		try {
			rangeObj = new Range(range, options);
		} catch (er) {
			return null;
		}
		versions.forEach((v) => {
			if (rangeObj.test(v)) {
				if (!min || minSV.compare(v) === 1) {
					min = v;
					minSV = new SemVer(min, options);
				}
			}
		});
		return min;
	};
	module.exports = minSatisfying;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/ranges/min-version.js
var require_min_version = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var SemVer = require_semver$1();
	var Range = require_range();
	var gt = require_gt();
	var minVersion = (range, loose) => {
		range = new Range(range, loose);
		let minver = new SemVer("0.0.0");
		if (range.test(minver)) return minver;
		minver = new SemVer("0.0.0-0");
		if (range.test(minver)) return minver;
		minver = null;
		for (let i = 0; i < range.set.length; ++i) {
			const comparators = range.set[i];
			let setMin = null;
			comparators.forEach((comparator) => {
				const compver = new SemVer(comparator.semver.version);
				switch (comparator.operator) {
					case ">":
						if (compver.prerelease.length === 0) compver.patch++;
						else compver.prerelease.push(0);
						compver.raw = compver.format();
					case "":
					case ">=":
						if (!setMin || gt(compver, setMin)) setMin = compver;
						break;
					case "<":
					case "<=": break;
					/* istanbul ignore next */
					default: throw new Error(`Unexpected operation: ${comparator.operator}`);
				}
			});
			if (setMin && (!minver || gt(minver, setMin))) minver = setMin;
		}
		if (minver && range.test(minver)) return minver;
		return null;
	};
	module.exports = minVersion;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/ranges/valid.js
var require_valid = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Range = require_range();
	var validRange = (range, options) => {
		try {
			return new Range(range, options).range || "*";
		} catch (er) {
			return null;
		}
	};
	module.exports = validRange;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/ranges/outside.js
var require_outside = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var SemVer = require_semver$1();
	var Comparator = require_comparator();
	var { ANY } = Comparator;
	var Range = require_range();
	var satisfies = require_satisfies();
	var gt = require_gt();
	var lt = require_lt();
	var lte = require_lte();
	var gte = require_gte();
	var outside = (version, range, hilo, options) => {
		version = new SemVer(version, options);
		range = new Range(range, options);
		let gtfn, ltefn, ltfn, comp, ecomp;
		switch (hilo) {
			case ">":
				gtfn = gt;
				ltefn = lte;
				ltfn = lt;
				comp = ">";
				ecomp = ">=";
				break;
			case "<":
				gtfn = lt;
				ltefn = gte;
				ltfn = gt;
				comp = "<";
				ecomp = "<=";
				break;
			default: throw new TypeError("Must provide a hilo val of \"<\" or \">\"");
		}
		if (satisfies(version, range, options)) return false;
		for (let i = 0; i < range.set.length; ++i) {
			const comparators = range.set[i];
			let high = null;
			let low = null;
			comparators.forEach((comparator) => {
				if (comparator.semver === ANY) comparator = new Comparator(">=0.0.0");
				high = high || comparator;
				low = low || comparator;
				if (gtfn(comparator.semver, high.semver, options)) high = comparator;
				else if (ltfn(comparator.semver, low.semver, options)) low = comparator;
			});
			if (high.operator === comp || high.operator === ecomp) return false;
			if ((!low.operator || low.operator === comp) && ltefn(version, low.semver)) return false;
			else if (low.operator === ecomp && ltfn(version, low.semver)) return false;
		}
		return true;
	};
	module.exports = outside;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/ranges/gtr.js
var require_gtr = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var outside = require_outside();
	var gtr = (version, range, options) => outside(version, range, ">", options);
	module.exports = gtr;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/ranges/ltr.js
var require_ltr = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var outside = require_outside();
	var ltr = (version, range, options) => outside(version, range, "<", options);
	module.exports = ltr;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/ranges/intersects.js
var require_intersects = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Range = require_range();
	var intersects = (r1, r2, options) => {
		r1 = new Range(r1, options);
		r2 = new Range(r2, options);
		return r1.intersects(r2, options);
	};
	module.exports = intersects;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/ranges/simplify.js
var require_simplify = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var satisfies = require_satisfies();
	var compare = require_compare();
	module.exports = (versions, range, options) => {
		const set = [];
		let first = null;
		let prev = null;
		const v = versions.sort((a, b) => compare(a, b, options));
		for (const version of v) if (satisfies(version, range, options)) {
			prev = version;
			if (!first) first = version;
		} else {
			if (prev) set.push([first, prev]);
			prev = null;
			first = null;
		}
		if (first) set.push([first, null]);
		const ranges = [];
		for (const [min, max] of set) if (min === max) ranges.push(min);
		else if (!max && min === v[0]) ranges.push("*");
		else if (!max) ranges.push(`>=${min}`);
		else if (min === v[0]) ranges.push(`<=${max}`);
		else ranges.push(`${min} - ${max}`);
		const simplified = ranges.join(" || ");
		const original = typeof range.raw === "string" ? range.raw : String(range);
		return simplified.length < original.length ? simplified : range;
	};
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/ranges/subset.js
var require_subset = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Range = require_range();
	var Comparator = require_comparator();
	var { ANY } = Comparator;
	var satisfies = require_satisfies();
	var compare = require_compare();
	var subset = (sub, dom, options = {}) => {
		if (sub === dom) return true;
		sub = new Range(sub, options);
		dom = new Range(dom, options);
		let sawNonNull = false;
		OUTER: for (const simpleSub of sub.set) {
			for (const simpleDom of dom.set) {
				const isSub = simpleSubset(simpleSub, simpleDom, options);
				sawNonNull = sawNonNull || isSub !== null;
				if (isSub) continue OUTER;
			}
			if (sawNonNull) return false;
		}
		return true;
	};
	var minimumVersionWithPreRelease = [new Comparator(">=0.0.0-0")];
	var minimumVersion = [new Comparator(">=0.0.0")];
	var simpleSubset = (sub, dom, options) => {
		if (sub === dom) return true;
		if (sub.length === 1 && sub[0].semver === ANY) if (dom.length === 1 && dom[0].semver === ANY) return true;
		else if (options.includePrerelease) sub = minimumVersionWithPreRelease;
		else sub = minimumVersion;
		if (dom.length === 1 && dom[0].semver === ANY) if (options.includePrerelease) return true;
		else dom = minimumVersion;
		const eqSet = /* @__PURE__ */ new Set();
		let gt, lt;
		for (const c of sub) if (c.operator === ">" || c.operator === ">=") gt = higherGT(gt, c, options);
		else if (c.operator === "<" || c.operator === "<=") lt = lowerLT(lt, c, options);
		else eqSet.add(c.semver);
		if (eqSet.size > 1) return null;
		let gtltComp;
		if (gt && lt) {
			gtltComp = compare(gt.semver, lt.semver, options);
			if (gtltComp > 0) return null;
			else if (gtltComp === 0 && (gt.operator !== ">=" || lt.operator !== "<=")) return null;
		}
		for (const eq of eqSet) {
			if (gt && !satisfies(eq, String(gt), options)) return null;
			if (lt && !satisfies(eq, String(lt), options)) return null;
			for (const c of dom) if (!satisfies(eq, String(c), options)) return false;
			return true;
		}
		let higher, lower;
		let hasDomLT, hasDomGT;
		let needDomLTPre = lt && !options.includePrerelease && lt.semver.prerelease.length ? lt.semver : false;
		let needDomGTPre = gt && !options.includePrerelease && gt.semver.prerelease.length ? gt.semver : false;
		if (needDomLTPre && needDomLTPre.prerelease.length === 1 && lt.operator === "<" && needDomLTPre.prerelease[0] === 0) needDomLTPre = false;
		for (const c of dom) {
			hasDomGT = hasDomGT || c.operator === ">" || c.operator === ">=";
			hasDomLT = hasDomLT || c.operator === "<" || c.operator === "<=";
			if (gt) {
				if (needDomGTPre) {
					if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomGTPre.major && c.semver.minor === needDomGTPre.minor && c.semver.patch === needDomGTPre.patch) needDomGTPre = false;
				}
				if (c.operator === ">" || c.operator === ">=") {
					higher = higherGT(gt, c, options);
					if (higher === c && higher !== gt) return false;
				} else if (gt.operator === ">=" && !c.test(gt.semver)) return false;
			}
			if (lt) {
				if (needDomLTPre) {
					if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomLTPre.major && c.semver.minor === needDomLTPre.minor && c.semver.patch === needDomLTPre.patch) needDomLTPre = false;
				}
				if (c.operator === "<" || c.operator === "<=") {
					lower = lowerLT(lt, c, options);
					if (lower === c && lower !== lt) return false;
				} else if (lt.operator === "<=" && !c.test(lt.semver)) return false;
			}
			if (!c.operator && (lt || gt) && gtltComp !== 0) return false;
		}
		if (gt && hasDomLT && !lt && gtltComp !== 0) return false;
		if (lt && hasDomGT && !gt && gtltComp !== 0) return false;
		if (needDomGTPre || needDomLTPre) return false;
		return true;
	};
	var higherGT = (a, b, options) => {
		if (!a) return b;
		const comp = compare(a.semver, b.semver, options);
		return comp > 0 ? a : comp < 0 ? b : b.operator === ">" && a.operator === ">=" ? b : a;
	};
	var lowerLT = (a, b, options) => {
		if (!a) return b;
		const comp = compare(a.semver, b.semver, options);
		return comp < 0 ? a : comp > 0 ? b : b.operator === "<" && a.operator === "<=" ? b : a;
	};
	module.exports = subset;
}));
//#endregion
//#region node_modules/jsonwebtoken/node_modules/semver/index.js
var require_semver = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var internalRe = require_re();
	var constants = require_constants();
	var SemVer = require_semver$1();
	var identifiers = require_identifiers();
	module.exports = {
		parse: require_parse(),
		valid: require_valid$1(),
		clean: require_clean(),
		inc: require_inc(),
		diff: require_diff(),
		major: require_major(),
		minor: require_minor(),
		patch: require_patch(),
		prerelease: require_prerelease(),
		compare: require_compare(),
		rcompare: require_rcompare(),
		compareLoose: require_compare_loose(),
		compareBuild: require_compare_build(),
		sort: require_sort(),
		rsort: require_rsort(),
		gt: require_gt(),
		lt: require_lt(),
		eq: require_eq(),
		neq: require_neq(),
		gte: require_gte(),
		lte: require_lte(),
		cmp: require_cmp(),
		coerce: require_coerce(),
		truncate: require_truncate(),
		Comparator: require_comparator(),
		Range: require_range(),
		satisfies: require_satisfies(),
		toComparators: require_to_comparators(),
		maxSatisfying: require_max_satisfying(),
		minSatisfying: require_min_satisfying(),
		minVersion: require_min_version(),
		validRange: require_valid(),
		outside: require_outside(),
		gtr: require_gtr(),
		ltr: require_ltr(),
		intersects: require_intersects(),
		simplifyRange: require_simplify(),
		subset: require_subset(),
		SemVer,
		re: internalRe.re,
		src: internalRe.src,
		tokens: internalRe.t,
		SEMVER_SPEC_VERSION: constants.SEMVER_SPEC_VERSION,
		RELEASE_TYPES: constants.RELEASE_TYPES,
		compareIdentifiers: identifiers.compareIdentifiers,
		rcompareIdentifiers: identifiers.rcompareIdentifiers
	};
}));
//#endregion
//#region node_modules/jsonwebtoken/lib/asymmetricKeyDetailsSupported.js
var require_asymmetricKeyDetailsSupported = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_semver().satisfies(process.version, ">=15.7.0");
}));
//#endregion
//#region node_modules/jsonwebtoken/lib/rsaPssKeyDetailsSupported.js
var require_rsaPssKeyDetailsSupported = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_semver().satisfies(process.version, ">=16.9.0");
}));
//#endregion
//#region node_modules/jsonwebtoken/lib/validateAsymmetricKey.js
var require_validateAsymmetricKey = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var ASYMMETRIC_KEY_DETAILS_SUPPORTED = require_asymmetricKeyDetailsSupported();
	var RSA_PSS_KEY_DETAILS_SUPPORTED = require_rsaPssKeyDetailsSupported();
	var allowedAlgorithmsForKeys = {
		"ec": [
			"ES256",
			"ES384",
			"ES512"
		],
		"rsa": [
			"RS256",
			"PS256",
			"RS384",
			"PS384",
			"RS512",
			"PS512"
		],
		"rsa-pss": [
			"PS256",
			"PS384",
			"PS512"
		]
	};
	var allowedCurves = {
		ES256: "prime256v1",
		ES384: "secp384r1",
		ES512: "secp521r1"
	};
	module.exports = function(algorithm, key) {
		if (!algorithm || !key) return;
		const keyType = key.asymmetricKeyType;
		if (!keyType) return;
		const allowedAlgorithms = allowedAlgorithmsForKeys[keyType];
		if (!allowedAlgorithms) throw new Error(`Unknown key type "${keyType}".`);
		if (!allowedAlgorithms.includes(algorithm)) throw new Error(`"alg" parameter for "${keyType}" key type must be one of: ${allowedAlgorithms.join(", ")}.`);
		/* istanbul ignore next */
		if (ASYMMETRIC_KEY_DETAILS_SUPPORTED) switch (keyType) {
			case "ec":
				const keyCurve = key.asymmetricKeyDetails.namedCurve;
				const allowedCurve = allowedCurves[algorithm];
				if (keyCurve !== allowedCurve) throw new Error(`"alg" parameter "${algorithm}" requires curve "${allowedCurve}".`);
				break;
			case "rsa-pss": if (RSA_PSS_KEY_DETAILS_SUPPORTED) {
				const length = parseInt(algorithm.slice(-3), 10);
				const { hashAlgorithm, mgf1HashAlgorithm, saltLength } = key.asymmetricKeyDetails;
				if (hashAlgorithm !== `sha${length}` || mgf1HashAlgorithm !== hashAlgorithm) throw new Error(`Invalid key for this operation, its RSA-PSS parameters do not meet the requirements of "alg" ${algorithm}.`);
				if (saltLength !== void 0 && saltLength > length >> 3) throw new Error(`Invalid key for this operation, its RSA-PSS parameter saltLength does not meet the requirements of "alg" ${algorithm}.`);
			}
		}
	};
}));
//#endregion
//#region node_modules/jsonwebtoken/lib/psSupported.js
var require_psSupported = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_semver().satisfies(process.version, "^6.12.0 || >=8.0.0");
}));
//#endregion
//#region node_modules/jsonwebtoken/verify.js
var require_verify = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var JsonWebTokenError = require_JsonWebTokenError();
	var NotBeforeError = require_NotBeforeError();
	var TokenExpiredError = require_TokenExpiredError();
	var decode = require_decode();
	var timespan = require_timespan();
	var validateAsymmetricKey = require_validateAsymmetricKey();
	var PS_SUPPORTED = require_psSupported();
	var jws = require_jws();
	var { KeyObject: KeyObject$1, createSecretKey: createSecretKey$1, createPublicKey } = __require("crypto");
	var PUB_KEY_ALGS = [
		"RS256",
		"RS384",
		"RS512"
	];
	var EC_KEY_ALGS = [
		"ES256",
		"ES384",
		"ES512"
	];
	var RSA_KEY_ALGS = [
		"RS256",
		"RS384",
		"RS512"
	];
	var HS_ALGS = [
		"HS256",
		"HS384",
		"HS512"
	];
	if (PS_SUPPORTED) {
		PUB_KEY_ALGS.splice(PUB_KEY_ALGS.length, 0, "PS256", "PS384", "PS512");
		RSA_KEY_ALGS.splice(RSA_KEY_ALGS.length, 0, "PS256", "PS384", "PS512");
	}
	module.exports = function(jwtString, secretOrPublicKey, options, callback) {
		if (typeof options === "function" && !callback) {
			callback = options;
			options = {};
		}
		if (!options) options = {};
		options = Object.assign({}, options);
		let done;
		if (callback) done = callback;
		else done = function(err, data) {
			if (err) throw err;
			return data;
		};
		if (options.clockTimestamp && typeof options.clockTimestamp !== "number") return done(new JsonWebTokenError("clockTimestamp must be a number"));
		if (options.nonce !== void 0 && (typeof options.nonce !== "string" || options.nonce.trim() === "")) return done(new JsonWebTokenError("nonce must be a non-empty string"));
		if (options.allowInvalidAsymmetricKeyTypes !== void 0 && typeof options.allowInvalidAsymmetricKeyTypes !== "boolean") return done(new JsonWebTokenError("allowInvalidAsymmetricKeyTypes must be a boolean"));
		const clockTimestamp = options.clockTimestamp || Math.floor(Date.now() / 1e3);
		if (!jwtString) return done(new JsonWebTokenError("jwt must be provided"));
		if (typeof jwtString !== "string") return done(new JsonWebTokenError("jwt must be a string"));
		const parts = jwtString.split(".");
		if (parts.length !== 3) return done(new JsonWebTokenError("jwt malformed"));
		let decodedToken;
		try {
			decodedToken = decode(jwtString, { complete: true });
		} catch (err) {
			return done(err);
		}
		if (!decodedToken) return done(new JsonWebTokenError("invalid token"));
		const header = decodedToken.header;
		let getSecret;
		if (typeof secretOrPublicKey === "function") {
			if (!callback) return done(new JsonWebTokenError("verify must be called asynchronous if secret or public key is provided as a callback"));
			getSecret = secretOrPublicKey;
		} else getSecret = function(header, secretCallback) {
			return secretCallback(null, secretOrPublicKey);
		};
		return getSecret(header, function(err, secretOrPublicKey) {
			if (err) return done(new JsonWebTokenError("error in secret or public key callback: " + err.message));
			const hasSignature = parts[2].trim() !== "";
			if (!hasSignature && secretOrPublicKey) return done(new JsonWebTokenError("jwt signature is required"));
			if (hasSignature && !secretOrPublicKey) return done(new JsonWebTokenError("secret or public key must be provided"));
			if (!hasSignature && !options.algorithms) return done(new JsonWebTokenError("please specify \"none\" in \"algorithms\" to verify unsigned tokens"));
			if (secretOrPublicKey != null && !(secretOrPublicKey instanceof KeyObject$1)) try {
				secretOrPublicKey = createPublicKey(secretOrPublicKey);
			} catch (_) {
				try {
					secretOrPublicKey = createSecretKey$1(typeof secretOrPublicKey === "string" ? Buffer.from(secretOrPublicKey) : secretOrPublicKey);
				} catch (_) {
					return done(new JsonWebTokenError("secretOrPublicKey is not valid key material"));
				}
			}
			if (!options.algorithms) if (secretOrPublicKey.type === "secret") options.algorithms = HS_ALGS;
			else if (["rsa", "rsa-pss"].includes(secretOrPublicKey.asymmetricKeyType)) options.algorithms = RSA_KEY_ALGS;
			else if (secretOrPublicKey.asymmetricKeyType === "ec") options.algorithms = EC_KEY_ALGS;
			else options.algorithms = PUB_KEY_ALGS;
			if (options.algorithms.indexOf(decodedToken.header.alg) === -1) return done(new JsonWebTokenError("invalid algorithm"));
			if (header.alg.startsWith("HS") && secretOrPublicKey.type !== "secret") return done(new JsonWebTokenError(`secretOrPublicKey must be a symmetric key when using ${header.alg}`));
			else if (/^(?:RS|PS|ES)/.test(header.alg) && secretOrPublicKey.type !== "public") return done(new JsonWebTokenError(`secretOrPublicKey must be an asymmetric key when using ${header.alg}`));
			if (!options.allowInvalidAsymmetricKeyTypes) try {
				validateAsymmetricKey(header.alg, secretOrPublicKey);
			} catch (e) {
				return done(e);
			}
			let valid;
			try {
				valid = jws.verify(jwtString, decodedToken.header.alg, secretOrPublicKey);
			} catch (e) {
				return done(e);
			}
			if (!valid) return done(new JsonWebTokenError("invalid signature"));
			const payload = decodedToken.payload;
			if (typeof payload.nbf !== "undefined" && !options.ignoreNotBefore) {
				if (typeof payload.nbf !== "number") return done(new JsonWebTokenError("invalid nbf value"));
				if (payload.nbf > clockTimestamp + (options.clockTolerance || 0)) return done(new NotBeforeError("jwt not active", /* @__PURE__ */ new Date(payload.nbf * 1e3)));
			}
			if (typeof payload.exp !== "undefined" && !options.ignoreExpiration) {
				if (typeof payload.exp !== "number") return done(new JsonWebTokenError("invalid exp value"));
				if (clockTimestamp >= payload.exp + (options.clockTolerance || 0)) return done(new TokenExpiredError("jwt expired", /* @__PURE__ */ new Date(payload.exp * 1e3)));
			}
			if (options.audience) {
				const audiences = Array.isArray(options.audience) ? options.audience : [options.audience];
				if (!(Array.isArray(payload.aud) ? payload.aud : [payload.aud]).some(function(targetAudience) {
					return audiences.some(function(audience) {
						return audience instanceof RegExp ? audience.test(targetAudience) : audience === targetAudience;
					});
				})) return done(new JsonWebTokenError("jwt audience invalid. expected: " + audiences.join(" or ")));
			}
			if (options.issuer) {
				if (typeof options.issuer === "string" && payload.iss !== options.issuer || Array.isArray(options.issuer) && options.issuer.indexOf(payload.iss) === -1) return done(new JsonWebTokenError("jwt issuer invalid. expected: " + options.issuer));
			}
			if (options.subject) {
				if (payload.sub !== options.subject) return done(new JsonWebTokenError("jwt subject invalid. expected: " + options.subject));
			}
			if (options.jwtid) {
				if (payload.jti !== options.jwtid) return done(new JsonWebTokenError("jwt jwtid invalid. expected: " + options.jwtid));
			}
			if (options.nonce) {
				if (payload.nonce !== options.nonce) return done(new JsonWebTokenError("jwt nonce invalid. expected: " + options.nonce));
			}
			if (options.maxAge) {
				if (typeof payload.iat !== "number") return done(new JsonWebTokenError("iat required when maxAge is specified"));
				const maxAgeTimestamp = timespan(options.maxAge, payload.iat);
				if (typeof maxAgeTimestamp === "undefined") return done(new JsonWebTokenError("\"maxAge\" should be a number of seconds or string representing a timespan eg: \"1d\", \"20h\", 60"));
				if (clockTimestamp >= maxAgeTimestamp + (options.clockTolerance || 0)) return done(new TokenExpiredError("maxAge exceeded", /* @__PURE__ */ new Date(maxAgeTimestamp * 1e3)));
			}
			if (options.complete === true) {
				const signature = decodedToken.signature;
				return done(null, {
					header,
					payload,
					signature
				});
			}
			return done(null, payload);
		});
	};
}));
//#endregion
//#region node_modules/lodash.includes/index.js
var require_lodash_includes = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* lodash (Custom Build) <https://lodash.com/>
	* Build: `lodash modularize exports="npm" -o ./`
	* Copyright jQuery Foundation and other contributors <https://jquery.org/>
	* Released under MIT license <https://lodash.com/license>
	* Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
	* Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
	*/
	/** Used as references for various `Number` constants. */
	var INFINITY = Infinity;
	var MAX_SAFE_INTEGER = 9007199254740991;
	var MAX_INTEGER = 17976931348623157e292;
	var NAN = NaN;
	/** `Object#toString` result references. */
	var argsTag = "[object Arguments]";
	var funcTag = "[object Function]";
	var genTag = "[object GeneratorFunction]";
	var stringTag = "[object String]";
	var symbolTag = "[object Symbol]";
	/** Used to match leading and trailing whitespace. */
	var reTrim = /^\s+|\s+$/g;
	/** Used to detect bad signed hexadecimal string values. */
	var reIsBadHex = /^[-+]0x[0-9a-f]+$/i;
	/** Used to detect binary string values. */
	var reIsBinary = /^0b[01]+$/i;
	/** Used to detect octal string values. */
	var reIsOctal = /^0o[0-7]+$/i;
	/** Used to detect unsigned integer values. */
	var reIsUint = /^(?:0|[1-9]\d*)$/;
	/** Built-in method references without a dependency on `root`. */
	var freeParseInt = parseInt;
	/**
	* A specialized version of `_.map` for arrays without support for iteratee
	* shorthands.
	*
	* @private
	* @param {Array} [array] The array to iterate over.
	* @param {Function} iteratee The function invoked per iteration.
	* @returns {Array} Returns the new mapped array.
	*/
	function arrayMap(array, iteratee) {
		var index = -1, length = array ? array.length : 0, result = Array(length);
		while (++index < length) result[index] = iteratee(array[index], index, array);
		return result;
	}
	/**
	* The base implementation of `_.findIndex` and `_.findLastIndex` without
	* support for iteratee shorthands.
	*
	* @private
	* @param {Array} array The array to inspect.
	* @param {Function} predicate The function invoked per iteration.
	* @param {number} fromIndex The index to search from.
	* @param {boolean} [fromRight] Specify iterating from right to left.
	* @returns {number} Returns the index of the matched value, else `-1`.
	*/
	function baseFindIndex(array, predicate, fromIndex, fromRight) {
		var length = array.length, index = fromIndex + (fromRight ? 1 : -1);
		while (fromRight ? index-- : ++index < length) if (predicate(array[index], index, array)) return index;
		return -1;
	}
	/**
	* The base implementation of `_.indexOf` without `fromIndex` bounds checks.
	*
	* @private
	* @param {Array} array The array to inspect.
	* @param {*} value The value to search for.
	* @param {number} fromIndex The index to search from.
	* @returns {number} Returns the index of the matched value, else `-1`.
	*/
	function baseIndexOf(array, value, fromIndex) {
		if (value !== value) return baseFindIndex(array, baseIsNaN, fromIndex);
		var index = fromIndex - 1, length = array.length;
		while (++index < length) if (array[index] === value) return index;
		return -1;
	}
	/**
	* The base implementation of `_.isNaN` without support for number objects.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is `NaN`, else `false`.
	*/
	function baseIsNaN(value) {
		return value !== value;
	}
	/**
	* The base implementation of `_.times` without support for iteratee shorthands
	* or max array length checks.
	*
	* @private
	* @param {number} n The number of times to invoke `iteratee`.
	* @param {Function} iteratee The function invoked per iteration.
	* @returns {Array} Returns the array of results.
	*/
	function baseTimes(n, iteratee) {
		var index = -1, result = Array(n);
		while (++index < n) result[index] = iteratee(index);
		return result;
	}
	/**
	* The base implementation of `_.values` and `_.valuesIn` which creates an
	* array of `object` property values corresponding to the property names
	* of `props`.
	*
	* @private
	* @param {Object} object The object to query.
	* @param {Array} props The property names to get values for.
	* @returns {Object} Returns the array of property values.
	*/
	function baseValues(object, props) {
		return arrayMap(props, function(key) {
			return object[key];
		});
	}
	/**
	* Creates a unary function that invokes `func` with its argument transformed.
	*
	* @private
	* @param {Function} func The function to wrap.
	* @param {Function} transform The argument transform.
	* @returns {Function} Returns the new function.
	*/
	function overArg(func, transform) {
		return function(arg) {
			return func(transform(arg));
		};
	}
	/** Used for built-in method references. */
	var objectProto = Object.prototype;
	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;
	/**
	* Used to resolve the
	* [`toStringTag`](http://ecma-international.org/ecma-262/7.0/#sec-object.prototype.tostring)
	* of values.
	*/
	var objectToString = objectProto.toString;
	/** Built-in value references. */
	var propertyIsEnumerable = objectProto.propertyIsEnumerable;
	var nativeKeys = overArg(Object.keys, Object);
	var nativeMax = Math.max;
	/**
	* Creates an array of the enumerable property names of the array-like `value`.
	*
	* @private
	* @param {*} value The value to query.
	* @param {boolean} inherited Specify returning inherited property names.
	* @returns {Array} Returns the array of property names.
	*/
	function arrayLikeKeys(value, inherited) {
		var result = isArray(value) || isArguments(value) ? baseTimes(value.length, String) : [];
		var length = result.length, skipIndexes = !!length;
		for (var key in value) if ((inherited || hasOwnProperty.call(value, key)) && !(skipIndexes && (key == "length" || isIndex(key, length)))) result.push(key);
		return result;
	}
	/**
	* The base implementation of `_.keys` which doesn't treat sparse arrays as dense.
	*
	* @private
	* @param {Object} object The object to query.
	* @returns {Array} Returns the array of property names.
	*/
	function baseKeys(object) {
		if (!isPrototype(object)) return nativeKeys(object);
		var result = [];
		for (var key in Object(object)) if (hasOwnProperty.call(object, key) && key != "constructor") result.push(key);
		return result;
	}
	/**
	* Checks if `value` is a valid array-like index.
	*
	* @private
	* @param {*} value The value to check.
	* @param {number} [length=MAX_SAFE_INTEGER] The upper bounds of a valid index.
	* @returns {boolean} Returns `true` if `value` is a valid index, else `false`.
	*/
	function isIndex(value, length) {
		length = length == null ? MAX_SAFE_INTEGER : length;
		return !!length && (typeof value == "number" || reIsUint.test(value)) && value > -1 && value % 1 == 0 && value < length;
	}
	/**
	* Checks if `value` is likely a prototype object.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a prototype, else `false`.
	*/
	function isPrototype(value) {
		var Ctor = value && value.constructor;
		return value === (typeof Ctor == "function" && Ctor.prototype || objectProto);
	}
	/**
	* Checks if `value` is in `collection`. If `collection` is a string, it's
	* checked for a substring of `value`, otherwise
	* [`SameValueZero`](http://ecma-international.org/ecma-262/7.0/#sec-samevaluezero)
	* is used for equality comparisons. If `fromIndex` is negative, it's used as
	* the offset from the end of `collection`.
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Collection
	* @param {Array|Object|string} collection The collection to inspect.
	* @param {*} value The value to search for.
	* @param {number} [fromIndex=0] The index to search from.
	* @param- {Object} [guard] Enables use as an iteratee for methods like `_.reduce`.
	* @returns {boolean} Returns `true` if `value` is found, else `false`.
	* @example
	*
	* _.includes([1, 2, 3], 1);
	* // => true
	*
	* _.includes([1, 2, 3], 1, 2);
	* // => false
	*
	* _.includes({ 'a': 1, 'b': 2 }, 1);
	* // => true
	*
	* _.includes('abcd', 'bc');
	* // => true
	*/
	function includes(collection, value, fromIndex, guard) {
		collection = isArrayLike(collection) ? collection : values(collection);
		fromIndex = fromIndex && !guard ? toInteger(fromIndex) : 0;
		var length = collection.length;
		if (fromIndex < 0) fromIndex = nativeMax(length + fromIndex, 0);
		return isString(collection) ? fromIndex <= length && collection.indexOf(value, fromIndex) > -1 : !!length && baseIndexOf(collection, value, fromIndex) > -1;
	}
	/**
	* Checks if `value` is likely an `arguments` object.
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an `arguments` object,
	*  else `false`.
	* @example
	*
	* _.isArguments(function() { return arguments; }());
	* // => true
	*
	* _.isArguments([1, 2, 3]);
	* // => false
	*/
	function isArguments(value) {
		return isArrayLikeObject(value) && hasOwnProperty.call(value, "callee") && (!propertyIsEnumerable.call(value, "callee") || objectToString.call(value) == argsTag);
	}
	/**
	* Checks if `value` is classified as an `Array` object.
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an array, else `false`.
	* @example
	*
	* _.isArray([1, 2, 3]);
	* // => true
	*
	* _.isArray(document.body.children);
	* // => false
	*
	* _.isArray('abc');
	* // => false
	*
	* _.isArray(_.noop);
	* // => false
	*/
	var isArray = Array.isArray;
	/**
	* Checks if `value` is array-like. A value is considered array-like if it's
	* not a function and has a `value.length` that's an integer greater than or
	* equal to `0` and less than or equal to `Number.MAX_SAFE_INTEGER`.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is array-like, else `false`.
	* @example
	*
	* _.isArrayLike([1, 2, 3]);
	* // => true
	*
	* _.isArrayLike(document.body.children);
	* // => true
	*
	* _.isArrayLike('abc');
	* // => true
	*
	* _.isArrayLike(_.noop);
	* // => false
	*/
	function isArrayLike(value) {
		return value != null && isLength(value.length) && !isFunction(value);
	}
	/**
	* This method is like `_.isArrayLike` except that it also checks if `value`
	* is an object.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an array-like object,
	*  else `false`.
	* @example
	*
	* _.isArrayLikeObject([1, 2, 3]);
	* // => true
	*
	* _.isArrayLikeObject(document.body.children);
	* // => true
	*
	* _.isArrayLikeObject('abc');
	* // => false
	*
	* _.isArrayLikeObject(_.noop);
	* // => false
	*/
	function isArrayLikeObject(value) {
		return isObjectLike(value) && isArrayLike(value);
	}
	/**
	* Checks if `value` is classified as a `Function` object.
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a function, else `false`.
	* @example
	*
	* _.isFunction(_);
	* // => true
	*
	* _.isFunction(/abc/);
	* // => false
	*/
	function isFunction(value) {
		var tag = isObject(value) ? objectToString.call(value) : "";
		return tag == funcTag || tag == genTag;
	}
	/**
	* Checks if `value` is a valid array-like length.
	*
	* **Note:** This method is loosely based on
	* [`ToLength`](http://ecma-international.org/ecma-262/7.0/#sec-tolength).
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a valid length, else `false`.
	* @example
	*
	* _.isLength(3);
	* // => true
	*
	* _.isLength(Number.MIN_VALUE);
	* // => false
	*
	* _.isLength(Infinity);
	* // => false
	*
	* _.isLength('3');
	* // => false
	*/
	function isLength(value) {
		return typeof value == "number" && value > -1 && value % 1 == 0 && value <= MAX_SAFE_INTEGER;
	}
	/**
	* Checks if `value` is the
	* [language type](http://www.ecma-international.org/ecma-262/7.0/#sec-ecmascript-language-types)
	* of `Object`. (e.g. arrays, functions, objects, regexes, `new Number(0)`, and `new String('')`)
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an object, else `false`.
	* @example
	*
	* _.isObject({});
	* // => true
	*
	* _.isObject([1, 2, 3]);
	* // => true
	*
	* _.isObject(_.noop);
	* // => true
	*
	* _.isObject(null);
	* // => false
	*/
	function isObject(value) {
		var type = typeof value;
		return !!value && (type == "object" || type == "function");
	}
	/**
	* Checks if `value` is object-like. A value is object-like if it's not `null`
	* and has a `typeof` result of "object".
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is object-like, else `false`.
	* @example
	*
	* _.isObjectLike({});
	* // => true
	*
	* _.isObjectLike([1, 2, 3]);
	* // => true
	*
	* _.isObjectLike(_.noop);
	* // => false
	*
	* _.isObjectLike(null);
	* // => false
	*/
	function isObjectLike(value) {
		return !!value && typeof value == "object";
	}
	/**
	* Checks if `value` is classified as a `String` primitive or object.
	*
	* @static
	* @since 0.1.0
	* @memberOf _
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a string, else `false`.
	* @example
	*
	* _.isString('abc');
	* // => true
	*
	* _.isString(1);
	* // => false
	*/
	function isString(value) {
		return typeof value == "string" || !isArray(value) && isObjectLike(value) && objectToString.call(value) == stringTag;
	}
	/**
	* Checks if `value` is classified as a `Symbol` primitive or object.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a symbol, else `false`.
	* @example
	*
	* _.isSymbol(Symbol.iterator);
	* // => true
	*
	* _.isSymbol('abc');
	* // => false
	*/
	function isSymbol(value) {
		return typeof value == "symbol" || isObjectLike(value) && objectToString.call(value) == symbolTag;
	}
	/**
	* Converts `value` to a finite number.
	*
	* @static
	* @memberOf _
	* @since 4.12.0
	* @category Lang
	* @param {*} value The value to convert.
	* @returns {number} Returns the converted number.
	* @example
	*
	* _.toFinite(3.2);
	* // => 3.2
	*
	* _.toFinite(Number.MIN_VALUE);
	* // => 5e-324
	*
	* _.toFinite(Infinity);
	* // => 1.7976931348623157e+308
	*
	* _.toFinite('3.2');
	* // => 3.2
	*/
	function toFinite(value) {
		if (!value) return value === 0 ? value : 0;
		value = toNumber(value);
		if (value === INFINITY || value === -Infinity) return (value < 0 ? -1 : 1) * MAX_INTEGER;
		return value === value ? value : 0;
	}
	/**
	* Converts `value` to an integer.
	*
	* **Note:** This method is loosely based on
	* [`ToInteger`](http://www.ecma-international.org/ecma-262/7.0/#sec-tointeger).
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to convert.
	* @returns {number} Returns the converted integer.
	* @example
	*
	* _.toInteger(3.2);
	* // => 3
	*
	* _.toInteger(Number.MIN_VALUE);
	* // => 0
	*
	* _.toInteger(Infinity);
	* // => 1.7976931348623157e+308
	*
	* _.toInteger('3.2');
	* // => 3
	*/
	function toInteger(value) {
		var result = toFinite(value), remainder = result % 1;
		return result === result ? remainder ? result - remainder : result : 0;
	}
	/**
	* Converts `value` to a number.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to process.
	* @returns {number} Returns the number.
	* @example
	*
	* _.toNumber(3.2);
	* // => 3.2
	*
	* _.toNumber(Number.MIN_VALUE);
	* // => 5e-324
	*
	* _.toNumber(Infinity);
	* // => Infinity
	*
	* _.toNumber('3.2');
	* // => 3.2
	*/
	function toNumber(value) {
		if (typeof value == "number") return value;
		if (isSymbol(value)) return NAN;
		if (isObject(value)) {
			var other = typeof value.valueOf == "function" ? value.valueOf() : value;
			value = isObject(other) ? other + "" : other;
		}
		if (typeof value != "string") return value === 0 ? value : +value;
		value = value.replace(reTrim, "");
		var isBinary = reIsBinary.test(value);
		return isBinary || reIsOctal.test(value) ? freeParseInt(value.slice(2), isBinary ? 2 : 8) : reIsBadHex.test(value) ? NAN : +value;
	}
	/**
	* Creates an array of the own enumerable property names of `object`.
	*
	* **Note:** Non-object values are coerced to objects. See the
	* [ES spec](http://ecma-international.org/ecma-262/7.0/#sec-object.keys)
	* for more details.
	*
	* @static
	* @since 0.1.0
	* @memberOf _
	* @category Object
	* @param {Object} object The object to query.
	* @returns {Array} Returns the array of property names.
	* @example
	*
	* function Foo() {
	*   this.a = 1;
	*   this.b = 2;
	* }
	*
	* Foo.prototype.c = 3;
	*
	* _.keys(new Foo);
	* // => ['a', 'b'] (iteration order is not guaranteed)
	*
	* _.keys('hi');
	* // => ['0', '1']
	*/
	function keys(object) {
		return isArrayLike(object) ? arrayLikeKeys(object) : baseKeys(object);
	}
	/**
	* Creates an array of the own enumerable string keyed property values of `object`.
	*
	* **Note:** Non-object values are coerced to objects.
	*
	* @static
	* @since 0.1.0
	* @memberOf _
	* @category Object
	* @param {Object} object The object to query.
	* @returns {Array} Returns the array of property values.
	* @example
	*
	* function Foo() {
	*   this.a = 1;
	*   this.b = 2;
	* }
	*
	* Foo.prototype.c = 3;
	*
	* _.values(new Foo);
	* // => [1, 2] (iteration order is not guaranteed)
	*
	* _.values('hi');
	* // => ['h', 'i']
	*/
	function values(object) {
		return object ? baseValues(object, keys(object)) : [];
	}
	module.exports = includes;
}));
//#endregion
//#region node_modules/lodash.isboolean/index.js
var require_lodash_isboolean = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* lodash 3.0.3 (Custom Build) <https://lodash.com/>
	* Build: `lodash modularize exports="npm" -o ./`
	* Copyright 2012-2016 The Dojo Foundation <http://dojofoundation.org/>
	* Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
	* Copyright 2009-2016 Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
	* Available under MIT license <https://lodash.com/license>
	*/
	/** `Object#toString` result references. */
	var boolTag = "[object Boolean]";
	/**
	* Used to resolve the [`toStringTag`](http://ecma-international.org/ecma-262/6.0/#sec-object.prototype.tostring)
	* of values.
	*/
	var objectToString = Object.prototype.toString;
	/**
	* Checks if `value` is classified as a boolean primitive or object.
	*
	* @static
	* @memberOf _
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is correctly classified, else `false`.
	* @example
	*
	* _.isBoolean(false);
	* // => true
	*
	* _.isBoolean(null);
	* // => false
	*/
	function isBoolean(value) {
		return value === true || value === false || isObjectLike(value) && objectToString.call(value) == boolTag;
	}
	/**
	* Checks if `value` is object-like. A value is object-like if it's not `null`
	* and has a `typeof` result of "object".
	*
	* @static
	* @memberOf _
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is object-like, else `false`.
	* @example
	*
	* _.isObjectLike({});
	* // => true
	*
	* _.isObjectLike([1, 2, 3]);
	* // => true
	*
	* _.isObjectLike(_.noop);
	* // => false
	*
	* _.isObjectLike(null);
	* // => false
	*/
	function isObjectLike(value) {
		return !!value && typeof value == "object";
	}
	module.exports = isBoolean;
}));
//#endregion
//#region node_modules/lodash.isinteger/index.js
var require_lodash_isinteger = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* lodash (Custom Build) <https://lodash.com/>
	* Build: `lodash modularize exports="npm" -o ./`
	* Copyright jQuery Foundation and other contributors <https://jquery.org/>
	* Released under MIT license <https://lodash.com/license>
	* Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
	* Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
	*/
	/** Used as references for various `Number` constants. */
	var INFINITY = Infinity;
	var MAX_INTEGER = 17976931348623157e292;
	var NAN = NaN;
	/** `Object#toString` result references. */
	var symbolTag = "[object Symbol]";
	/** Used to match leading and trailing whitespace. */
	var reTrim = /^\s+|\s+$/g;
	/** Used to detect bad signed hexadecimal string values. */
	var reIsBadHex = /^[-+]0x[0-9a-f]+$/i;
	/** Used to detect binary string values. */
	var reIsBinary = /^0b[01]+$/i;
	/** Used to detect octal string values. */
	var reIsOctal = /^0o[0-7]+$/i;
	/** Built-in method references without a dependency on `root`. */
	var freeParseInt = parseInt;
	/**
	* Used to resolve the
	* [`toStringTag`](http://ecma-international.org/ecma-262/7.0/#sec-object.prototype.tostring)
	* of values.
	*/
	var objectToString = Object.prototype.toString;
	/**
	* Checks if `value` is an integer.
	*
	* **Note:** This method is based on
	* [`Number.isInteger`](https://mdn.io/Number/isInteger).
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an integer, else `false`.
	* @example
	*
	* _.isInteger(3);
	* // => true
	*
	* _.isInteger(Number.MIN_VALUE);
	* // => false
	*
	* _.isInteger(Infinity);
	* // => false
	*
	* _.isInteger('3');
	* // => false
	*/
	function isInteger(value) {
		return typeof value == "number" && value == toInteger(value);
	}
	/**
	* Checks if `value` is the
	* [language type](http://www.ecma-international.org/ecma-262/7.0/#sec-ecmascript-language-types)
	* of `Object`. (e.g. arrays, functions, objects, regexes, `new Number(0)`, and `new String('')`)
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an object, else `false`.
	* @example
	*
	* _.isObject({});
	* // => true
	*
	* _.isObject([1, 2, 3]);
	* // => true
	*
	* _.isObject(_.noop);
	* // => true
	*
	* _.isObject(null);
	* // => false
	*/
	function isObject(value) {
		var type = typeof value;
		return !!value && (type == "object" || type == "function");
	}
	/**
	* Checks if `value` is object-like. A value is object-like if it's not `null`
	* and has a `typeof` result of "object".
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is object-like, else `false`.
	* @example
	*
	* _.isObjectLike({});
	* // => true
	*
	* _.isObjectLike([1, 2, 3]);
	* // => true
	*
	* _.isObjectLike(_.noop);
	* // => false
	*
	* _.isObjectLike(null);
	* // => false
	*/
	function isObjectLike(value) {
		return !!value && typeof value == "object";
	}
	/**
	* Checks if `value` is classified as a `Symbol` primitive or object.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a symbol, else `false`.
	* @example
	*
	* _.isSymbol(Symbol.iterator);
	* // => true
	*
	* _.isSymbol('abc');
	* // => false
	*/
	function isSymbol(value) {
		return typeof value == "symbol" || isObjectLike(value) && objectToString.call(value) == symbolTag;
	}
	/**
	* Converts `value` to a finite number.
	*
	* @static
	* @memberOf _
	* @since 4.12.0
	* @category Lang
	* @param {*} value The value to convert.
	* @returns {number} Returns the converted number.
	* @example
	*
	* _.toFinite(3.2);
	* // => 3.2
	*
	* _.toFinite(Number.MIN_VALUE);
	* // => 5e-324
	*
	* _.toFinite(Infinity);
	* // => 1.7976931348623157e+308
	*
	* _.toFinite('3.2');
	* // => 3.2
	*/
	function toFinite(value) {
		if (!value) return value === 0 ? value : 0;
		value = toNumber(value);
		if (value === INFINITY || value === -Infinity) return (value < 0 ? -1 : 1) * MAX_INTEGER;
		return value === value ? value : 0;
	}
	/**
	* Converts `value` to an integer.
	*
	* **Note:** This method is loosely based on
	* [`ToInteger`](http://www.ecma-international.org/ecma-262/7.0/#sec-tointeger).
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to convert.
	* @returns {number} Returns the converted integer.
	* @example
	*
	* _.toInteger(3.2);
	* // => 3
	*
	* _.toInteger(Number.MIN_VALUE);
	* // => 0
	*
	* _.toInteger(Infinity);
	* // => 1.7976931348623157e+308
	*
	* _.toInteger('3.2');
	* // => 3
	*/
	function toInteger(value) {
		var result = toFinite(value), remainder = result % 1;
		return result === result ? remainder ? result - remainder : result : 0;
	}
	/**
	* Converts `value` to a number.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to process.
	* @returns {number} Returns the number.
	* @example
	*
	* _.toNumber(3.2);
	* // => 3.2
	*
	* _.toNumber(Number.MIN_VALUE);
	* // => 5e-324
	*
	* _.toNumber(Infinity);
	* // => Infinity
	*
	* _.toNumber('3.2');
	* // => 3.2
	*/
	function toNumber(value) {
		if (typeof value == "number") return value;
		if (isSymbol(value)) return NAN;
		if (isObject(value)) {
			var other = typeof value.valueOf == "function" ? value.valueOf() : value;
			value = isObject(other) ? other + "" : other;
		}
		if (typeof value != "string") return value === 0 ? value : +value;
		value = value.replace(reTrim, "");
		var isBinary = reIsBinary.test(value);
		return isBinary || reIsOctal.test(value) ? freeParseInt(value.slice(2), isBinary ? 2 : 8) : reIsBadHex.test(value) ? NAN : +value;
	}
	module.exports = isInteger;
}));
//#endregion
//#region node_modules/lodash.isnumber/index.js
var require_lodash_isnumber = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* lodash 3.0.3 (Custom Build) <https://lodash.com/>
	* Build: `lodash modularize exports="npm" -o ./`
	* Copyright 2012-2016 The Dojo Foundation <http://dojofoundation.org/>
	* Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
	* Copyright 2009-2016 Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
	* Available under MIT license <https://lodash.com/license>
	*/
	/** `Object#toString` result references. */
	var numberTag = "[object Number]";
	/**
	* Used to resolve the [`toStringTag`](http://ecma-international.org/ecma-262/6.0/#sec-object.prototype.tostring)
	* of values.
	*/
	var objectToString = Object.prototype.toString;
	/**
	* Checks if `value` is object-like. A value is object-like if it's not `null`
	* and has a `typeof` result of "object".
	*
	* @static
	* @memberOf _
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is object-like, else `false`.
	* @example
	*
	* _.isObjectLike({});
	* // => true
	*
	* _.isObjectLike([1, 2, 3]);
	* // => true
	*
	* _.isObjectLike(_.noop);
	* // => false
	*
	* _.isObjectLike(null);
	* // => false
	*/
	function isObjectLike(value) {
		return !!value && typeof value == "object";
	}
	/**
	* Checks if `value` is classified as a `Number` primitive or object.
	*
	* **Note:** To exclude `Infinity`, `-Infinity`, and `NaN`, which are classified
	* as numbers, use the `_.isFinite` method.
	*
	* @static
	* @memberOf _
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is correctly classified, else `false`.
	* @example
	*
	* _.isNumber(3);
	* // => true
	*
	* _.isNumber(Number.MIN_VALUE);
	* // => true
	*
	* _.isNumber(Infinity);
	* // => true
	*
	* _.isNumber('3');
	* // => false
	*/
	function isNumber(value) {
		return typeof value == "number" || isObjectLike(value) && objectToString.call(value) == numberTag;
	}
	module.exports = isNumber;
}));
//#endregion
//#region node_modules/lodash.isplainobject/index.js
var require_lodash_isplainobject = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* lodash (Custom Build) <https://lodash.com/>
	* Build: `lodash modularize exports="npm" -o ./`
	* Copyright jQuery Foundation and other contributors <https://jquery.org/>
	* Released under MIT license <https://lodash.com/license>
	* Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
	* Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
	*/
	/** `Object#toString` result references. */
	var objectTag = "[object Object]";
	/**
	* Checks if `value` is a host object in IE < 9.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a host object, else `false`.
	*/
	function isHostObject(value) {
		var result = false;
		if (value != null && typeof value.toString != "function") try {
			result = !!(value + "");
		} catch (e) {}
		return result;
	}
	/**
	* Creates a unary function that invokes `func` with its argument transformed.
	*
	* @private
	* @param {Function} func The function to wrap.
	* @param {Function} transform The argument transform.
	* @returns {Function} Returns the new function.
	*/
	function overArg(func, transform) {
		return function(arg) {
			return func(transform(arg));
		};
	}
	/** Used for built-in method references. */
	var funcProto = Function.prototype;
	var objectProto = Object.prototype;
	/** Used to resolve the decompiled source of functions. */
	var funcToString = funcProto.toString;
	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;
	/** Used to infer the `Object` constructor. */
	var objectCtorString = funcToString.call(Object);
	/**
	* Used to resolve the
	* [`toStringTag`](http://ecma-international.org/ecma-262/7.0/#sec-object.prototype.tostring)
	* of values.
	*/
	var objectToString = objectProto.toString;
	/** Built-in value references. */
	var getPrototype = overArg(Object.getPrototypeOf, Object);
	/**
	* Checks if `value` is object-like. A value is object-like if it's not `null`
	* and has a `typeof` result of "object".
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is object-like, else `false`.
	* @example
	*
	* _.isObjectLike({});
	* // => true
	*
	* _.isObjectLike([1, 2, 3]);
	* // => true
	*
	* _.isObjectLike(_.noop);
	* // => false
	*
	* _.isObjectLike(null);
	* // => false
	*/
	function isObjectLike(value) {
		return !!value && typeof value == "object";
	}
	/**
	* Checks if `value` is a plain object, that is, an object created by the
	* `Object` constructor or one with a `[[Prototype]]` of `null`.
	*
	* @static
	* @memberOf _
	* @since 0.8.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a plain object, else `false`.
	* @example
	*
	* function Foo() {
	*   this.a = 1;
	* }
	*
	* _.isPlainObject(new Foo);
	* // => false
	*
	* _.isPlainObject([1, 2, 3]);
	* // => false
	*
	* _.isPlainObject({ 'x': 0, 'y': 0 });
	* // => true
	*
	* _.isPlainObject(Object.create(null));
	* // => true
	*/
	function isPlainObject(value) {
		if (!isObjectLike(value) || objectToString.call(value) != objectTag || isHostObject(value)) return false;
		var proto = getPrototype(value);
		if (proto === null) return true;
		var Ctor = hasOwnProperty.call(proto, "constructor") && proto.constructor;
		return typeof Ctor == "function" && Ctor instanceof Ctor && funcToString.call(Ctor) == objectCtorString;
	}
	module.exports = isPlainObject;
}));
//#endregion
//#region node_modules/lodash.isstring/index.js
var require_lodash_isstring = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* lodash 4.0.1 (Custom Build) <https://lodash.com/>
	* Build: `lodash modularize exports="npm" -o ./`
	* Copyright 2012-2016 The Dojo Foundation <http://dojofoundation.org/>
	* Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
	* Copyright 2009-2016 Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
	* Available under MIT license <https://lodash.com/license>
	*/
	/** `Object#toString` result references. */
	var stringTag = "[object String]";
	/**
	* Used to resolve the [`toStringTag`](http://ecma-international.org/ecma-262/6.0/#sec-object.prototype.tostring)
	* of values.
	*/
	var objectToString = Object.prototype.toString;
	/**
	* Checks if `value` is classified as an `Array` object.
	*
	* @static
	* @memberOf _
	* @type Function
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is correctly classified, else `false`.
	* @example
	*
	* _.isArray([1, 2, 3]);
	* // => true
	*
	* _.isArray(document.body.children);
	* // => false
	*
	* _.isArray('abc');
	* // => false
	*
	* _.isArray(_.noop);
	* // => false
	*/
	var isArray = Array.isArray;
	/**
	* Checks if `value` is object-like. A value is object-like if it's not `null`
	* and has a `typeof` result of "object".
	*
	* @static
	* @memberOf _
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is object-like, else `false`.
	* @example
	*
	* _.isObjectLike({});
	* // => true
	*
	* _.isObjectLike([1, 2, 3]);
	* // => true
	*
	* _.isObjectLike(_.noop);
	* // => false
	*
	* _.isObjectLike(null);
	* // => false
	*/
	function isObjectLike(value) {
		return !!value && typeof value == "object";
	}
	/**
	* Checks if `value` is classified as a `String` primitive or object.
	*
	* @static
	* @memberOf _
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is correctly classified, else `false`.
	* @example
	*
	* _.isString('abc');
	* // => true
	*
	* _.isString(1);
	* // => false
	*/
	function isString(value) {
		return typeof value == "string" || !isArray(value) && isObjectLike(value) && objectToString.call(value) == stringTag;
	}
	module.exports = isString;
}));
//#endregion
//#region node_modules/lodash.once/index.js
var require_lodash_once = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* lodash (Custom Build) <https://lodash.com/>
	* Build: `lodash modularize exports="npm" -o ./`
	* Copyright jQuery Foundation and other contributors <https://jquery.org/>
	* Released under MIT license <https://lodash.com/license>
	* Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
	* Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
	*/
	/** Used as the `TypeError` message for "Functions" methods. */
	var FUNC_ERROR_TEXT = "Expected a function";
	/** Used as references for various `Number` constants. */
	var INFINITY = Infinity;
	var MAX_INTEGER = 17976931348623157e292;
	var NAN = NaN;
	/** `Object#toString` result references. */
	var symbolTag = "[object Symbol]";
	/** Used to match leading and trailing whitespace. */
	var reTrim = /^\s+|\s+$/g;
	/** Used to detect bad signed hexadecimal string values. */
	var reIsBadHex = /^[-+]0x[0-9a-f]+$/i;
	/** Used to detect binary string values. */
	var reIsBinary = /^0b[01]+$/i;
	/** Used to detect octal string values. */
	var reIsOctal = /^0o[0-7]+$/i;
	/** Built-in method references without a dependency on `root`. */
	var freeParseInt = parseInt;
	/**
	* Used to resolve the
	* [`toStringTag`](http://ecma-international.org/ecma-262/7.0/#sec-object.prototype.tostring)
	* of values.
	*/
	var objectToString = Object.prototype.toString;
	/**
	* Creates a function that invokes `func`, with the `this` binding and arguments
	* of the created function, while it's called less than `n` times. Subsequent
	* calls to the created function return the result of the last `func` invocation.
	*
	* @static
	* @memberOf _
	* @since 3.0.0
	* @category Function
	* @param {number} n The number of calls at which `func` is no longer invoked.
	* @param {Function} func The function to restrict.
	* @returns {Function} Returns the new restricted function.
	* @example
	*
	* jQuery(element).on('click', _.before(5, addContactToList));
	* // => Allows adding up to 4 contacts to the list.
	*/
	function before(n, func) {
		var result;
		if (typeof func != "function") throw new TypeError(FUNC_ERROR_TEXT);
		n = toInteger(n);
		return function() {
			if (--n > 0) result = func.apply(this, arguments);
			if (n <= 1) func = void 0;
			return result;
		};
	}
	/**
	* Creates a function that is restricted to invoking `func` once. Repeat calls
	* to the function return the value of the first invocation. The `func` is
	* invoked with the `this` binding and arguments of the created function.
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Function
	* @param {Function} func The function to restrict.
	* @returns {Function} Returns the new restricted function.
	* @example
	*
	* var initialize = _.once(createApplication);
	* initialize();
	* initialize();
	* // => `createApplication` is invoked once
	*/
	function once(func) {
		return before(2, func);
	}
	/**
	* Checks if `value` is the
	* [language type](http://www.ecma-international.org/ecma-262/7.0/#sec-ecmascript-language-types)
	* of `Object`. (e.g. arrays, functions, objects, regexes, `new Number(0)`, and `new String('')`)
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an object, else `false`.
	* @example
	*
	* _.isObject({});
	* // => true
	*
	* _.isObject([1, 2, 3]);
	* // => true
	*
	* _.isObject(_.noop);
	* // => true
	*
	* _.isObject(null);
	* // => false
	*/
	function isObject(value) {
		var type = typeof value;
		return !!value && (type == "object" || type == "function");
	}
	/**
	* Checks if `value` is object-like. A value is object-like if it's not `null`
	* and has a `typeof` result of "object".
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is object-like, else `false`.
	* @example
	*
	* _.isObjectLike({});
	* // => true
	*
	* _.isObjectLike([1, 2, 3]);
	* // => true
	*
	* _.isObjectLike(_.noop);
	* // => false
	*
	* _.isObjectLike(null);
	* // => false
	*/
	function isObjectLike(value) {
		return !!value && typeof value == "object";
	}
	/**
	* Checks if `value` is classified as a `Symbol` primitive or object.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a symbol, else `false`.
	* @example
	*
	* _.isSymbol(Symbol.iterator);
	* // => true
	*
	* _.isSymbol('abc');
	* // => false
	*/
	function isSymbol(value) {
		return typeof value == "symbol" || isObjectLike(value) && objectToString.call(value) == symbolTag;
	}
	/**
	* Converts `value` to a finite number.
	*
	* @static
	* @memberOf _
	* @since 4.12.0
	* @category Lang
	* @param {*} value The value to convert.
	* @returns {number} Returns the converted number.
	* @example
	*
	* _.toFinite(3.2);
	* // => 3.2
	*
	* _.toFinite(Number.MIN_VALUE);
	* // => 5e-324
	*
	* _.toFinite(Infinity);
	* // => 1.7976931348623157e+308
	*
	* _.toFinite('3.2');
	* // => 3.2
	*/
	function toFinite(value) {
		if (!value) return value === 0 ? value : 0;
		value = toNumber(value);
		if (value === INFINITY || value === -Infinity) return (value < 0 ? -1 : 1) * MAX_INTEGER;
		return value === value ? value : 0;
	}
	/**
	* Converts `value` to an integer.
	*
	* **Note:** This method is loosely based on
	* [`ToInteger`](http://www.ecma-international.org/ecma-262/7.0/#sec-tointeger).
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to convert.
	* @returns {number} Returns the converted integer.
	* @example
	*
	* _.toInteger(3.2);
	* // => 3
	*
	* _.toInteger(Number.MIN_VALUE);
	* // => 0
	*
	* _.toInteger(Infinity);
	* // => 1.7976931348623157e+308
	*
	* _.toInteger('3.2');
	* // => 3
	*/
	function toInteger(value) {
		var result = toFinite(value), remainder = result % 1;
		return result === result ? remainder ? result - remainder : result : 0;
	}
	/**
	* Converts `value` to a number.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to process.
	* @returns {number} Returns the number.
	* @example
	*
	* _.toNumber(3.2);
	* // => 3.2
	*
	* _.toNumber(Number.MIN_VALUE);
	* // => 5e-324
	*
	* _.toNumber(Infinity);
	* // => Infinity
	*
	* _.toNumber('3.2');
	* // => 3.2
	*/
	function toNumber(value) {
		if (typeof value == "number") return value;
		if (isSymbol(value)) return NAN;
		if (isObject(value)) {
			var other = typeof value.valueOf == "function" ? value.valueOf() : value;
			value = isObject(other) ? other + "" : other;
		}
		if (typeof value != "string") return value === 0 ? value : +value;
		value = value.replace(reTrim, "");
		var isBinary = reIsBinary.test(value);
		return isBinary || reIsOctal.test(value) ? freeParseInt(value.slice(2), isBinary ? 2 : 8) : reIsBadHex.test(value) ? NAN : +value;
	}
	module.exports = once;
}));
//#endregion
//#region node_modules/jsonwebtoken/sign.js
var require_sign = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var timespan = require_timespan();
	var PS_SUPPORTED = require_psSupported();
	var validateAsymmetricKey = require_validateAsymmetricKey();
	var jws = require_jws();
	var includes = require_lodash_includes();
	var isBoolean = require_lodash_isboolean();
	var isInteger = require_lodash_isinteger();
	var isNumber = require_lodash_isnumber();
	var isPlainObject = require_lodash_isplainobject();
	var isString = require_lodash_isstring();
	var once = require_lodash_once();
	var { KeyObject, createSecretKey, createPrivateKey } = __require("crypto");
	var SUPPORTED_ALGS = [
		"RS256",
		"RS384",
		"RS512",
		"ES256",
		"ES384",
		"ES512",
		"HS256",
		"HS384",
		"HS512",
		"none"
	];
	if (PS_SUPPORTED) SUPPORTED_ALGS.splice(3, 0, "PS256", "PS384", "PS512");
	var sign_options_schema = {
		expiresIn: {
			isValid: function(value) {
				return isInteger(value) || isString(value) && value;
			},
			message: "\"expiresIn\" should be a number of seconds or string representing a timespan"
		},
		notBefore: {
			isValid: function(value) {
				return isInteger(value) || isString(value) && value;
			},
			message: "\"notBefore\" should be a number of seconds or string representing a timespan"
		},
		audience: {
			isValid: function(value) {
				return isString(value) || Array.isArray(value);
			},
			message: "\"audience\" must be a string or array"
		},
		algorithm: {
			isValid: includes.bind(null, SUPPORTED_ALGS),
			message: "\"algorithm\" must be a valid string enum value"
		},
		header: {
			isValid: isPlainObject,
			message: "\"header\" must be an object"
		},
		encoding: {
			isValid: isString,
			message: "\"encoding\" must be a string"
		},
		issuer: {
			isValid: isString,
			message: "\"issuer\" must be a string"
		},
		subject: {
			isValid: isString,
			message: "\"subject\" must be a string"
		},
		jwtid: {
			isValid: isString,
			message: "\"jwtid\" must be a string"
		},
		noTimestamp: {
			isValid: isBoolean,
			message: "\"noTimestamp\" must be a boolean"
		},
		keyid: {
			isValid: isString,
			message: "\"keyid\" must be a string"
		},
		mutatePayload: {
			isValid: isBoolean,
			message: "\"mutatePayload\" must be a boolean"
		},
		allowInsecureKeySizes: {
			isValid: isBoolean,
			message: "\"allowInsecureKeySizes\" must be a boolean"
		},
		allowInvalidAsymmetricKeyTypes: {
			isValid: isBoolean,
			message: "\"allowInvalidAsymmetricKeyTypes\" must be a boolean"
		}
	};
	var registered_claims_schema = {
		iat: {
			isValid: isNumber,
			message: "\"iat\" should be a number of seconds"
		},
		exp: {
			isValid: isNumber,
			message: "\"exp\" should be a number of seconds"
		},
		nbf: {
			isValid: isNumber,
			message: "\"nbf\" should be a number of seconds"
		}
	};
	function validate(schema, allowUnknown, object, parameterName) {
		if (!isPlainObject(object)) throw new Error("Expected \"" + parameterName + "\" to be a plain object.");
		Object.keys(object).forEach(function(key) {
			const validator = schema[key];
			if (!validator) {
				if (!allowUnknown) throw new Error("\"" + key + "\" is not allowed in \"" + parameterName + "\"");
				return;
			}
			if (!validator.isValid(object[key])) throw new Error(validator.message);
		});
	}
	function validateOptions(options) {
		return validate(sign_options_schema, false, options, "options");
	}
	function validatePayload(payload) {
		return validate(registered_claims_schema, true, payload, "payload");
	}
	var options_to_payload = {
		"audience": "aud",
		"issuer": "iss",
		"subject": "sub",
		"jwtid": "jti"
	};
	var options_for_objects = [
		"expiresIn",
		"notBefore",
		"noTimestamp",
		"audience",
		"issuer",
		"subject",
		"jwtid"
	];
	module.exports = function(payload, secretOrPrivateKey, options, callback) {
		if (typeof options === "function") {
			callback = options;
			options = {};
		} else options = options || {};
		const isObjectPayload = typeof payload === "object" && !Buffer.isBuffer(payload);
		const header = Object.assign({
			alg: options.algorithm || "HS256",
			typ: isObjectPayload ? "JWT" : void 0,
			kid: options.keyid
		}, options.header);
		function failure(err) {
			if (callback) return callback(err);
			throw err;
		}
		if (!secretOrPrivateKey && options.algorithm !== "none") return failure(/* @__PURE__ */ new Error("secretOrPrivateKey must have a value"));
		if (secretOrPrivateKey != null && !(secretOrPrivateKey instanceof KeyObject)) try {
			secretOrPrivateKey = createPrivateKey(secretOrPrivateKey);
		} catch (_) {
			try {
				secretOrPrivateKey = createSecretKey(typeof secretOrPrivateKey === "string" ? Buffer.from(secretOrPrivateKey) : secretOrPrivateKey);
			} catch (_) {
				return failure(/* @__PURE__ */ new Error("secretOrPrivateKey is not valid key material"));
			}
		}
		if (header.alg.startsWith("HS") && secretOrPrivateKey.type !== "secret") return failure(/* @__PURE__ */ new Error(`secretOrPrivateKey must be a symmetric key when using ${header.alg}`));
		else if (/^(?:RS|PS|ES)/.test(header.alg)) {
			if (secretOrPrivateKey.type !== "private") return failure(/* @__PURE__ */ new Error(`secretOrPrivateKey must be an asymmetric key when using ${header.alg}`));
			if (!options.allowInsecureKeySizes && !header.alg.startsWith("ES") && secretOrPrivateKey.asymmetricKeyDetails !== void 0 && secretOrPrivateKey.asymmetricKeyDetails.modulusLength < 2048) return failure(/* @__PURE__ */ new Error(`secretOrPrivateKey has a minimum key size of 2048 bits for ${header.alg}`));
		}
		if (typeof payload === "undefined") return failure(/* @__PURE__ */ new Error("payload is required"));
		else if (isObjectPayload) {
			try {
				validatePayload(payload);
			} catch (error) {
				return failure(error);
			}
			if (!options.mutatePayload) payload = Object.assign({}, payload);
		} else {
			const invalid_options = options_for_objects.filter(function(opt) {
				return typeof options[opt] !== "undefined";
			});
			if (invalid_options.length > 0) return failure(/* @__PURE__ */ new Error("invalid " + invalid_options.join(",") + " option for " + typeof payload + " payload"));
		}
		if (typeof payload.exp !== "undefined" && typeof options.expiresIn !== "undefined") return failure(/* @__PURE__ */ new Error("Bad \"options.expiresIn\" option the payload already has an \"exp\" property."));
		if (typeof payload.nbf !== "undefined" && typeof options.notBefore !== "undefined") return failure(/* @__PURE__ */ new Error("Bad \"options.notBefore\" option the payload already has an \"nbf\" property."));
		try {
			validateOptions(options);
		} catch (error) {
			return failure(error);
		}
		if (!options.allowInvalidAsymmetricKeyTypes) try {
			validateAsymmetricKey(header.alg, secretOrPrivateKey);
		} catch (error) {
			return failure(error);
		}
		const timestamp = payload.iat || Math.floor(Date.now() / 1e3);
		if (options.noTimestamp) delete payload.iat;
		else if (isObjectPayload) payload.iat = timestamp;
		if (typeof options.notBefore !== "undefined") {
			try {
				payload.nbf = timespan(options.notBefore, timestamp);
			} catch (err) {
				return failure(err);
			}
			if (typeof payload.nbf === "undefined") return failure(/* @__PURE__ */ new Error("\"notBefore\" should be a number of seconds or string representing a timespan eg: \"1d\", \"20h\", 60"));
		}
		if (typeof options.expiresIn !== "undefined" && typeof payload === "object") {
			try {
				payload.exp = timespan(options.expiresIn, timestamp);
			} catch (err) {
				return failure(err);
			}
			if (typeof payload.exp === "undefined") return failure(/* @__PURE__ */ new Error("\"expiresIn\" should be a number of seconds or string representing a timespan eg: \"1d\", \"20h\", 60"));
		}
		Object.keys(options_to_payload).forEach(function(key) {
			const claim = options_to_payload[key];
			if (typeof options[key] !== "undefined") {
				if (typeof payload[claim] !== "undefined") return failure(/* @__PURE__ */ new Error("Bad \"options." + key + "\" option. The payload already has an \"" + claim + "\" property."));
				payload[claim] = options[key];
			}
		});
		const encoding = options.encoding || "utf8";
		if (typeof callback === "function") {
			callback = callback && once(callback);
			jws.createSign({
				header,
				privateKey: secretOrPrivateKey,
				payload,
				encoding
			}).once("error", callback).once("done", function(signature) {
				if (!options.allowInsecureKeySizes && /^(?:RS|PS)/.test(header.alg) && signature.length < 256) return callback(/* @__PURE__ */ new Error(`secretOrPrivateKey has a minimum key size of 2048 bits for ${header.alg}`));
				callback(null, signature);
			});
		} else {
			let signature = jws.sign({
				header,
				payload,
				secret: secretOrPrivateKey,
				encoding
			});
			if (!options.allowInsecureKeySizes && /^(?:RS|PS)/.test(header.alg) && signature.length < 256) throw new Error(`secretOrPrivateKey has a minimum key size of 2048 bits for ${header.alg}`);
			return signature;
		}
	};
}));
//#endregion
//#region node_modules/jsonwebtoken/index.js
var require_jsonwebtoken = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = {
		decode: require_decode(),
		verify: require_verify(),
		sign: require_sign(),
		JsonWebTokenError: require_JsonWebTokenError(),
		NotBeforeError: require_NotBeforeError(),
		TokenExpiredError: require_TokenExpiredError()
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/buffer_utils.js
function concat(...buffers) {
	const size = buffers.reduce((acc, { length }) => acc + length, 0);
	const buf = new Uint8Array(size);
	let i = 0;
	for (const buffer of buffers) {
		buf.set(buffer, i);
		i += buffer.length;
	}
	return buf;
}
function writeUInt32BE(buf, value, offset) {
	if (value < 0 || value >= MAX_INT32) throw new RangeError(`value must be >= 0 and <= ${MAX_INT32 - 1}. Received ${value}`);
	buf.set([
		value >>> 24,
		value >>> 16,
		value >>> 8,
		value & 255
	], offset);
}
function uint64be(value) {
	const high = Math.floor(value / MAX_INT32);
	const low = value % MAX_INT32;
	const buf = /* @__PURE__ */ new Uint8Array(8);
	writeUInt32BE(buf, high, 0);
	writeUInt32BE(buf, low, 4);
	return buf;
}
function uint32be(value) {
	const buf = /* @__PURE__ */ new Uint8Array(4);
	writeUInt32BE(buf, value);
	return buf;
}
function encode$1(string) {
	const bytes = new Uint8Array(string.length);
	for (let i = 0; i < string.length; i++) {
		const code = string.charCodeAt(i);
		if (code > 127) throw new TypeError("non-ASCII string encountered in encode()");
		bytes[i] = code;
	}
	return bytes;
}
var encoder, decoder, strictDecoder, MAX_INT32;
var init_buffer_utils = __esmMin((() => {
	encoder = new TextEncoder();
	decoder = new TextDecoder();
	strictDecoder = new TextDecoder("utf-8", { fatal: true });
	MAX_INT32 = 2 ** 32;
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/crypto_key.js
function checkUsage(key, usage) {
	if (usage && !key.usages.includes(usage)) throw new TypeError(`CryptoKey does not support this operation, its usages must include ${usage}.`);
}
function checkModulusLength(alg, key) {
	const { modulusLength } = key.algorithm;
	if (typeof modulusLength !== "number" || modulusLength < 2048) throw new TypeError(`${alg} requires key modulusLength to be 2048 bits or larger`);
}
function checkCryptoKey(key, expected, usage) {
	const algorithm = key.algorithm;
	if (algorithm.name !== expected.name) throw unusable(expected.name);
	if (expected.hash && algorithm.hash?.name !== expected.hash) throw unusable(expected.hash, "algorithm.hash");
	if (expected.namedCurve && algorithm.namedCurve !== expected.namedCurve) throw unusable(expected.namedCurve, "algorithm.namedCurve");
	if (expected.length !== void 0 && algorithm.length !== expected.length) throw unusable(expected.length, "algorithm.length");
	checkUsage(key, usage);
}
var unusable;
var init_crypto_key = __esmMin((() => {
	unusable = (name, prop = "algorithm.name") => /* @__PURE__ */ new TypeError(`CryptoKey does not support this operation, its ${prop} must be ${name}`);
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/invalid_key_input.js
function message(msg, actual, ...types) {
	if (types.length > 2) {
		const last = types.pop();
		msg += `one of type ${types.join(", ")}, or ${last}.`;
	} else if (types.length === 2) msg += `one of type ${types[0]} or ${types[1]}.`;
	else msg += `of type ${types[0]}.`;
	if (actual == null) msg += ` Received ${actual}`;
	else if (typeof actual === "function" && actual.name) msg += ` Received function ${actual.name}`;
	else if (typeof actual === "object" && actual != null) {
		if (actual.constructor?.name) msg += ` Received an instance of ${actual.constructor.name}`;
	}
	return msg;
}
var invalidKeyInput, withAlg;
var init_invalid_key_input = __esmMin((() => {
	invalidKeyInput = (actual, ...types) => message("Key must be ", actual, ...types);
	withAlg = (alg, actual, ...types) => message(`Key for the ${alg} algorithm must be `, actual, ...types);
}));
//#endregion
//#region node_modules/jose/dist/webapi/util/errors.js
var errors_exports = /* @__PURE__ */ __exportAll({
	JOSEAlgNotAllowed: () => JOSEAlgNotAllowed,
	JOSEError: () => JOSEError,
	JOSENotSupported: () => JOSENotSupported,
	JWEDecryptionFailed: () => JWEDecryptionFailed,
	JWEInvalid: () => JWEInvalid,
	JWKInvalid: () => JWKInvalid,
	JWKSInvalid: () => JWKSInvalid,
	JWKSMultipleMatchingKeys: () => JWKSMultipleMatchingKeys,
	JWKSNoMatchingKey: () => JWKSNoMatchingKey,
	JWKSTimeout: () => JWKSTimeout,
	JWSInvalid: () => JWSInvalid,
	JWSSignatureVerificationFailed: () => JWSSignatureVerificationFailed,
	JWTClaimValidationFailed: () => JWTClaimValidationFailed,
	JWTExpired: () => JWTExpired,
	JWTInvalid: () => JWTInvalid
});
var JOSEError, JWTClaimValidationFailed, JWTExpired, JOSEAlgNotAllowed, JOSENotSupported, JWEDecryptionFailed, JWEInvalid, JWSInvalid, JWTInvalid, JWKInvalid, JWKSInvalid, JWKSNoMatchingKey, JWKSMultipleMatchingKeys, JWKSTimeout, JWSSignatureVerificationFailed;
var init_errors = __esmMin((() => {
	JOSEError = class extends Error {
		static code = "ERR_JOSE_GENERIC";
		code = "ERR_JOSE_GENERIC";
		constructor(message, options) {
			super(message, options);
			this.name = this.constructor.name;
			Error.captureStackTrace?.(this, this.constructor);
		}
	};
	JWTClaimValidationFailed = class extends JOSEError {
		static code = "ERR_JWT_CLAIM_VALIDATION_FAILED";
		code = "ERR_JWT_CLAIM_VALIDATION_FAILED";
		claim;
		reason;
		payload;
		constructor(message, payload, claim = "unspecified", reason = "unspecified") {
			super(message, { cause: {
				claim,
				reason,
				payload
			} });
			this.claim = claim;
			this.reason = reason;
			this.payload = payload;
		}
	};
	JWTExpired = class extends JOSEError {
		static code = "ERR_JWT_EXPIRED";
		code = "ERR_JWT_EXPIRED";
		claim;
		reason;
		payload;
		constructor(message, payload, claim = "unspecified", reason = "unspecified") {
			super(message, { cause: {
				claim,
				reason,
				payload
			} });
			this.claim = claim;
			this.reason = reason;
			this.payload = payload;
		}
	};
	JOSEAlgNotAllowed = class extends JOSEError {
		static code = "ERR_JOSE_ALG_NOT_ALLOWED";
		code = "ERR_JOSE_ALG_NOT_ALLOWED";
	};
	JOSENotSupported = class extends JOSEError {
		static code = "ERR_JOSE_NOT_SUPPORTED";
		code = "ERR_JOSE_NOT_SUPPORTED";
	};
	JWEDecryptionFailed = class extends JOSEError {
		static code = "ERR_JWE_DECRYPTION_FAILED";
		code = "ERR_JWE_DECRYPTION_FAILED";
		constructor(message = "decryption operation failed", options) {
			super(message, options);
		}
	};
	JWEInvalid = class extends JOSEError {
		static code = "ERR_JWE_INVALID";
		code = "ERR_JWE_INVALID";
	};
	JWSInvalid = class extends JOSEError {
		static code = "ERR_JWS_INVALID";
		code = "ERR_JWS_INVALID";
	};
	JWTInvalid = class extends JOSEError {
		static code = "ERR_JWT_INVALID";
		code = "ERR_JWT_INVALID";
	};
	JWKInvalid = class extends JOSEError {
		static code = "ERR_JWK_INVALID";
		code = "ERR_JWK_INVALID";
	};
	JWKSInvalid = class extends JOSEError {
		static code = "ERR_JWKS_INVALID";
		code = "ERR_JWKS_INVALID";
	};
	JWKSNoMatchingKey = class extends JOSEError {
		static code = "ERR_JWKS_NO_MATCHING_KEY";
		code = "ERR_JWKS_NO_MATCHING_KEY";
		constructor(message = "no applicable key found in the JSON Web Key Set", options) {
			super(message, options);
		}
	};
	JWKSMultipleMatchingKeys = class extends JOSEError {
		[Symbol.asyncIterator] = async function* () {};
		static code = "ERR_JWKS_MULTIPLE_MATCHING_KEYS";
		code = "ERR_JWKS_MULTIPLE_MATCHING_KEYS";
		constructor(message = "multiple matching keys found in the JSON Web Key Set", options) {
			super(message, options);
		}
	};
	JWKSTimeout = class extends JOSEError {
		static code = "ERR_JWKS_TIMEOUT";
		code = "ERR_JWKS_TIMEOUT";
		constructor(message = "request timed out", options) {
			super(message, options);
		}
	};
	JWSSignatureVerificationFailed = class extends JOSEError {
		static code = "ERR_JWS_SIGNATURE_VERIFICATION_FAILED";
		code = "ERR_JWS_SIGNATURE_VERIFICATION_FAILED";
		constructor(message = "signature verification failed", options) {
			super(message, options);
		}
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/is_key_like.js
function assertCryptoKey(key) {
	if (!isCryptoKey(key)) throw new Error("CryptoKey instance expected");
}
var isCryptoKey, isKeyObject, isKeyLike;
var init_is_key_like = __esmMin((() => {
	isCryptoKey = (key) => {
		if (key?.[Symbol.toStringTag] === "CryptoKey") return true;
		try {
			return key instanceof CryptoKey;
		} catch {
			return false;
		}
	};
	isKeyObject = (key) => key?.[Symbol.toStringTag] === "KeyObject";
	isKeyLike = (key) => isCryptoKey(key) || isKeyObject(key);
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/content_encryption.js
function checkCekLength(cek, expected) {
	const actual = cek.byteLength << 3;
	if (actual !== expected) throw new JWEInvalid(`Invalid Content Encryption Key length. Expected ${expected} bits, got ${actual} bits`);
}
function checkIvLength(enc, iv) {
	if (iv.length << 3 !== enc.ivBits) throw new JWEInvalid("Invalid Initialization Vector length");
}
async function cbcKeySetup(enc, cek, usage) {
	if (!(cek instanceof Uint8Array)) throw new TypeError(invalidKeyInput(cek, "Uint8Array"));
	const keySize = enc.cekBits >> 1;
	return [
		await crypto.subtle.importKey("raw", cek.subarray(keySize >> 3), "AES-CBC", false, [usage]),
		await crypto.subtle.importKey("raw", cek.subarray(0, keySize >> 3), {
			hash: `SHA-${keySize << 1}`,
			name: "HMAC"
		}, false, ["sign"]),
		keySize
	];
}
async function cbcHmacTag(macKey, macData, keySize) {
	return new Uint8Array((await crypto.subtle.sign("HMAC", macKey, macData)).slice(0, keySize >> 3));
}
async function cbcEncrypt(enc, plaintext, cek, iv, aad) {
	const [encKey, macKey, keySize] = await cbcKeySetup(enc, cek, "encrypt");
	const ciphertext = new Uint8Array(await crypto.subtle.encrypt({
		iv,
		name: "AES-CBC"
	}, encKey, plaintext));
	return {
		ciphertext,
		tag: await cbcHmacTag(macKey, concat(aad, iv, ciphertext, uint64be(aad.length * 8)), keySize),
		iv
	};
}
async function timingSafeEqual(a, b) {
	const algorithm = {
		name: "HMAC",
		hash: "SHA-256"
	};
	const key = await crypto.subtle.generateKey(algorithm, false, ["sign", "verify"]);
	const aHmac = await crypto.subtle.sign(algorithm, key, a);
	return crypto.subtle.verify(algorithm, key, aHmac, b);
}
async function cbcDecrypt(enc, cek, ciphertext, iv, tag, aad) {
	const [encKey, macKey, keySize] = await cbcKeySetup(enc, cek, "decrypt");
	const expectedTag = await cbcHmacTag(macKey, concat(aad, iv, ciphertext, uint64be(aad.length * 8)), keySize);
	let macCheckPassed;
	try {
		macCheckPassed = await timingSafeEqual(tag, expectedTag);
	} catch {}
	if (!macCheckPassed) throw new JWEDecryptionFailed();
	let plaintext;
	try {
		plaintext = new Uint8Array(await crypto.subtle.decrypt({
			iv,
			name: "AES-CBC"
		}, encKey, ciphertext));
	} catch {}
	if (!plaintext) throw new JWEDecryptionFailed();
	return plaintext;
}
async function gcmEncrypt(enc, plaintext, cek, iv, aad) {
	const encKey = cek instanceof Uint8Array ? await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]) : (checkCryptoKey(cek, enc.subtle, "encrypt"), cek);
	const encrypted = new Uint8Array(await crypto.subtle.encrypt({
		additionalData: aad,
		iv,
		name: "AES-GCM",
		tagLength: 128
	}, encKey, plaintext));
	const tag = encrypted.slice(-16);
	return {
		ciphertext: encrypted.slice(0, -16),
		tag,
		iv
	};
}
async function gcmDecrypt(enc, cek, ciphertext, iv, tag, aad) {
	const encKey = cek instanceof Uint8Array ? await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["decrypt"]) : (checkCryptoKey(cek, enc.subtle, "decrypt"), cek);
	try {
		return new Uint8Array(await crypto.subtle.decrypt({
			additionalData: aad,
			iv,
			name: "AES-GCM",
			tagLength: 128
		}, encKey, concat(ciphertext, tag)));
	} catch {
		throw new JWEDecryptionFailed();
	}
}
async function encrypt(enc, plaintext, cek, iv, aad) {
	if (!isCryptoKey(cek) && !(cek instanceof Uint8Array)) throw new TypeError(invalidKeyInput(cek, "CryptoKey", "KeyObject", "Uint8Array", "JSON Web Key"));
	if (iv) checkIvLength(enc, iv);
	else iv = generateIv(enc);
	if (cek instanceof Uint8Array) checkCekLength(cek, enc.cekBits);
	return enc.cbc ? cbcEncrypt(enc, plaintext, cek, iv, aad) : gcmEncrypt(enc, plaintext, cek, iv, aad);
}
async function decrypt(enc, cek, ciphertext, iv, tag, aad) {
	if (!isCryptoKey(cek) && !(cek instanceof Uint8Array)) throw new TypeError(invalidKeyInput(cek, "CryptoKey", "KeyObject", "Uint8Array", "JSON Web Key"));
	if (!iv) throw new JWEInvalid("JWE Initialization Vector missing");
	if (!tag) throw new JWEInvalid("JWE Authentication Tag missing");
	checkIvLength(enc, iv);
	if (cek instanceof Uint8Array) checkCekLength(cek, enc.cekBits);
	return enc.cbc ? cbcDecrypt(enc, cek, ciphertext, iv, tag, aad) : gcmDecrypt(enc, cek, ciphertext, iv, tag, aad);
}
var generateCek, generateIv;
var init_content_encryption = __esmMin((() => {
	init_buffer_utils();
	init_crypto_key();
	init_invalid_key_input();
	init_errors();
	init_is_key_like();
	generateCek = (enc) => crypto.getRandomValues(new Uint8Array(enc.cekBits >> 3));
	generateIv = (enc) => crypto.getRandomValues(new Uint8Array(enc.ivBits >> 3));
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/base64.js
function encodeBase64(input) {
	if (Uint8Array.prototype.toBase64) return input.toBase64();
	const CHUNK_SIZE = 32768;
	const arr = [];
	for (let i = 0; i < input.length; i += CHUNK_SIZE) arr.push(String.fromCharCode.apply(null, input.subarray(i, i + CHUNK_SIZE)));
	return btoa(arr.join(""));
}
function decodeBase64(encoded) {
	if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded);
	const binary = atob(encoded);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
	return bytes;
}
var init_base64 = __esmMin((() => {}));
//#endregion
//#region node_modules/jose/dist/webapi/util/base64url.js
var base64url_exports = /* @__PURE__ */ __exportAll({
	decode: () => decode,
	encode: () => encode
});
function decode(input) {
	if (Uint8Array.fromBase64) try {
		return Uint8Array.fromBase64(typeof input === "string" ? input : decoder.decode(input), { alphabet: "base64url" });
	} catch (cause) {
		throw new TypeError(invalid, { cause });
	}
	let encoded = input;
	if (encoded instanceof Uint8Array) encoded = decoder.decode(encoded);
	if (encoded.includes("+") || encoded.includes("/")) throw new TypeError(invalid);
	encoded = encoded.replace(/-/g, "+").replace(/_/g, "/");
	try {
		return decodeBase64(encoded);
	} catch {
		throw new TypeError(invalid);
	}
}
function encode(input) {
	let unencoded = input;
	if (typeof unencoded === "string") unencoded = encoder.encode(unencoded);
	if (Uint8Array.prototype.toBase64) return unencoded.toBase64({
		alphabet: "base64url",
		omitPadding: true
	});
	return encodeBase64(unencoded).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}
var invalid;
var init_base64url = __esmMin((() => {
	init_buffer_utils();
	init_base64();
	invalid = "The input to be decoded is not correctly encoded.";
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/type_checks.js
function isObject(input) {
	if (typeof input !== "object" || input === null || Object.prototype.toString.call(input) !== "[object Object]") return false;
	const prototype = Object.getPrototypeOf(input);
	if (prototype === null) return true;
	let proto = prototype;
	while (Object.getPrototypeOf(proto) !== null) proto = Object.getPrototypeOf(proto);
	return prototype === proto;
}
function isDisjoint(...headers) {
	const parameters = /* @__PURE__ */ new Set();
	for (const header of headers) {
		if (!header) continue;
		for (const parameter of Object.keys(header)) {
			if (parameters.has(parameter)) return false;
			parameters.add(parameter);
		}
	}
	return true;
}
var isJWK, isPrivateJWK, isPublicJWK, isSecretJWK;
var init_type_checks = __esmMin((() => {
	isJWK = (key) => isObject(key) && typeof key.kty === "string";
	isPrivateJWK = (key) => key.kty !== "oct" && (key.kty === "AKP" && typeof key.priv === "string" || typeof key.d === "string");
	isPublicJWK = (key) => key.kty !== "oct" && key.d === void 0 && key.priv === void 0;
	isSecretJWK = (key) => key.kty === "oct" && typeof key.k === "string";
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/helpers.js
function assertNotSet(value, name) {
	if (value) throw new TypeError(`${name} can only be called once`);
}
function decodeBase64url(value, label, ErrorClass) {
	try {
		return decode(value);
	} catch {
		throw new ErrorClass(`Failed to base64url decode the ${label}`);
	}
}
function encodeBase64url(value, label, ErrorClass) {
	try {
		return encode$1(value);
	} catch {
		throw new ErrorClass(`The ${label} is not a valid base64url string`);
	}
}
async function digest(algorithm, data) {
	const subtleDigest = `SHA-${algorithm.slice(-3)}`;
	return new Uint8Array(await crypto.subtle.digest(subtleDigest, data));
}
function parseJoseHeader(b64, ErrorClass, message) {
	let parsed;
	try {
		parsed = JSON.parse(strictDecoder.decode(decode(b64)));
	} catch {
		throw new ErrorClass(message);
	}
	if (!isObject(parsed)) throw new ErrorClass(message);
	return parsed;
}
var unprotected;
var init_helpers = __esmMin((() => {
	init_base64url();
	init_buffer_utils();
	init_type_checks();
	unprotected = Symbol();
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/jwk_to_key.js
async function jwkToKey(entry, jwk) {
	if (jwk.kty === "RSA" && "oth" in jwk && jwk.oth !== void 0) throw new JOSENotSupported("RSA JWK \"oth\" (Other Primes Info) Parameter value is not supported");
	if (!entry.kty.includes(jwk.kty)) throw new JOSENotSupported("Invalid or unsupported JWK \"alg\" (Algorithm) Parameter value");
	const algorithm = entry.resolve?.({
		kty: jwk.kty,
		crv: jwk.crv
	}) ?? entry.subtle;
	const isPrivate = !!(jwk.d || jwk.priv);
	const keyData = { ...jwk };
	if (keyData.kty !== "AKP") delete keyData.alg;
	delete keyData.use;
	return crypto.subtle.importKey("jwk", keyData, algorithm, jwk.ext ?? !isPrivate, jwk.key_ops ?? entry.usages[isPrivate ? 1 : 0]);
}
var init_jwk_to_key = __esmMin((() => {
	init_errors();
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/key.js
function checkKeyType(entry, key, usage) {
	const { alg, secret } = entry;
	const privateKey = usage === "decrypt" || usage === "sign";
	if (secret && key instanceof Uint8Array) return [BYTES, key];
	if (isJWK(key)) {
		if (secret ? !isSecretJWK(key) : !(privateKey ? isPrivateJWK(key) : isPublicJWK(key))) throw new TypeError(secret ? `JSON Web Key for symmetric algorithms must have JWK "kty" (Key Type) equal to "oct" and the JWK "k" (Key Value) present` : `JSON Web Key for this operation must be a ${privateKey ? "private" : "public"} JWK`);
		jwkMatchesOp(entry, key, usage);
		return [JWK, key];
	}
	if (!isKeyLike(key)) throw new TypeError(secret ? withAlg(alg, key, "CryptoKey", "KeyObject", "JSON Web Key", "Uint8Array") : withAlg(alg, key, "CryptoKey", "KeyObject", "JSON Web Key"));
	if (secret) {
		if (key.type !== "secret") throw new TypeError(`${tag(key)} instances for symmetric algorithms must be of type "secret"`);
	} else {
		if (key.type === "secret") throw new TypeError(`${tag(key)} instances for asymmetric algorithms must not be of type "secret"`);
		const expectedType = privateKey ? "private" : "public";
		if ((key.type === "public" || key.type === "private") && key.type !== expectedType) {
			const operation = usage === "sign" ? "signing" : usage === "verify" ? "verifying" : `${usage.slice(0, -1)}tion`;
			throw new TypeError(`${tag(key)} instances for asymmetric algorithm ${operation} must be of type "${expectedType}"`);
		}
	}
	return isCryptoKey(key) ? [CRYPTO, key] : [KEYOBJECT, key];
}
function cached(key, alg, value) {
	cache ||= /* @__PURE__ */ new WeakMap();
	const entry = cache.get(key);
	if (value) if (entry) entry[alg] = value;
	else cache.set(key, {
		__proto__: null,
		[alg]: value
	});
	return value ?? entry?.[alg];
}
async function prepareKey(entry, key, usage) {
	const tagged = checkKeyType(entry, key, usage);
	switch (tagged[0]) {
		case BYTES:
		case CRYPTO: return tagged[1];
		case JWK: {
			const key = tagged[1];
			if (key.k) return decode(key.k);
			if (!Object.isFrozen(key)) {
				const { key_ops } = key;
				if (Array.isArray(key_ops)) Object.freeze(key_ops);
				Object.freeze(key);
			}
			return handleJWK(key, key, entry);
		}
		case KEYOBJECT: {
			const keyObject = tagged[1];
			if (keyObject.type === "secret") return keyObject.export();
			if ("toCryptoKey" in keyObject && typeof keyObject.toCryptoKey === "function") return handleKeyObject(keyObject, entry);
			return handleJWK(keyObject, keyObject.export({ format: "jwk" }), entry);
		}
	}
}
var tag, jwkMatchesOp, BYTES, CRYPTO, KEYOBJECT, JWK, cache, nist, handleJWK, handleKeyObject;
var init_key = __esmMin((() => {
	init_invalid_key_input();
	init_is_key_like();
	init_type_checks();
	init_base64url();
	init_jwk_to_key();
	tag = (key) => key[Symbol.toStringTag];
	jwkMatchesOp = (entry, key, usage) => {
		const { alg } = entry;
		if (key.use !== void 0) {
			const expected = usage === "sign" || usage === "verify" ? "sig" : "enc";
			if (key.use !== expected) throw new TypeError(`Invalid key for this operation, its "use" must be "${expected}" when present`);
		}
		if (key.alg !== void 0 && key.alg !== alg) throw new TypeError(`Invalid key for this operation, its "alg" must be "${alg}" when present`);
		if (Array.isArray(key.key_ops)) {
			const expectedKeyOp = usage === "encrypt" || usage === "decrypt" ? entry.ops?.[usage === "encrypt" ? 0 : 1] : usage;
			if (expectedKeyOp && !key.key_ops.includes(expectedKeyOp)) throw new TypeError(`Invalid key for this operation, its "key_ops" must include "${expectedKeyOp}" when present`);
		}
	};
	BYTES = 0;
	CRYPTO = 1;
	KEYOBJECT = 2;
	JWK = 3;
	nist = {
		__proto__: null,
		prime256v1: "P-256",
		secp384r1: "P-384",
		secp521r1: "P-521"
	};
	handleJWK = async (key, jwk, entry) => cached(key, entry.alg) ?? cached(key, entry.alg, await jwkToKey(entry, {
		...jwk,
		alg: entry.alg
	}));
	handleKeyObject = (keyObject, entry) => {
		const hit = cached(keyObject, entry.alg);
		if (hit) return hit;
		const isPublic = keyObject.type === "public";
		const usages = entry.usages[isPublic ? 0 : 1];
		const { asymmetricKeyType } = keyObject;
		const crv = nist[keyObject.asymmetricKeyDetails?.namedCurve];
		const params = entry.resolve?.({
			crv,
			asymmetricKeyType
		}) ?? entry.subtle;
		return cached(keyObject, entry.alg, keyObject.toCryptoKey(params, isPublic, usages));
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/key_descriptor.js
function table(entries) {
	const out = { __proto__: null };
	for (const alg in entries) out[alg] = {
		...entries[alg],
		alg
	};
	return out;
}
var init_key_descriptor = __esmMin((() => {}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/jwe_algorithms.js
function rsaes(bits) {
	return {
		kty: ["RSA"],
		subtle: {
			name: "RSA-OAEP",
			hash: `SHA-${bits}`
		},
		usages: wrap,
		ops: ["wrapKey", "unwrapKey"]
	};
}
function ecdh() {
	return {
		kty: ["EC", "OKP"],
		subtle: { name: "ECDH" },
		resolve: ({ kty, crv, asymmetricKeyType }) => {
			if (crv === "X25519" || asymmetricKeyType === "x25519") return { name: "X25519" };
			if (kty === "OKP") throw new JOSENotSupported("Invalid or unsupported JWK \"alg\" (Algorithm) Parameter value");
			return {
				name: "ECDH",
				namedCurve: crv
			};
		},
		usages: derive,
		ops: [void 0, "deriveBits"]
	};
}
function aeskw(bits, gcm = false) {
	return {
		kty: ["oct"],
		secret: true,
		subtle: {
			name: gcm ? "AES-GCM" : "AES-KW",
			length: bits
		},
		usages: none,
		ops: gcm ? ["encrypt", "decrypt"] : ["wrapKey", "unwrapKey"]
	};
}
function pbes2() {
	return {
		kty: ["oct"],
		secret: true,
		subtle: { name: "PBKDF2" },
		usages: none,
		ops: ["deriveBits", "deriveBits"]
	};
}
function contentEncryption(bits, cbc = false) {
	return {
		kty: ["oct"],
		secret: true,
		subtle: {
			name: cbc ? "AES-CBC" : "AES-GCM",
			length: bits
		},
		usages: none,
		ops: contentOps,
		cekBits: bits,
		ivBits: cbc ? 128 : 96,
		cbc
	};
}
function unsupported(parameter, name) {
	throw new JOSENotSupported(`Invalid or unsupported "${parameter}" (JWE ${name}) header value`);
}
function jweAlgorithm(alg) {
	return (typeof alg === "string" ? JWE[alg] : void 0) ?? unsupported("alg", "Algorithm");
}
function jweEncryption(enc) {
	return (typeof enc === "string" ? ENC[enc] : void 0) ?? unsupported("enc", "Encryption Algorithm");
}
var wrap, derive, none, JWE, contentOps, ENC;
var init_jwe_algorithms = __esmMin((() => {
	init_errors();
	init_key_descriptor();
	wrap = [["encrypt", "wrapKey"], ["decrypt", "unwrapKey"]];
	derive = [[], ["deriveBits"]];
	none = [[], []];
	JWE = table({
		dir: {
			kty: ["oct"],
			secret: true,
			subtle: { name: "AES-GCM" },
			usages: none,
			ops: ["encrypt", "decrypt"]
		},
		"RSA-OAEP": rsaes(1),
		"RSA-OAEP-256": rsaes(256),
		"RSA-OAEP-384": rsaes(384),
		"RSA-OAEP-512": rsaes(512),
		"ECDH-ES": ecdh(),
		"ECDH-ES+A128KW": ecdh(),
		"ECDH-ES+A192KW": ecdh(),
		"ECDH-ES+A256KW": ecdh(),
		A128KW: aeskw(128),
		A192KW: aeskw(192),
		A256KW: aeskw(256),
		A128GCMKW: aeskw(128, true),
		A192GCMKW: aeskw(192, true),
		A256GCMKW: aeskw(256, true),
		"PBES2-HS256+A128KW": pbes2(),
		"PBES2-HS384+A192KW": pbes2(),
		"PBES2-HS512+A256KW": pbes2()
	});
	contentOps = ["encrypt", "decrypt"];
	ENC = table({
		A128GCM: contentEncryption(128),
		A192GCM: contentEncryption(192),
		A256GCM: contentEncryption(256),
		"A128CBC-HS256": contentEncryption(256, true),
		"A192CBC-HS384": contentEncryption(384, true),
		"A256CBC-HS512": contentEncryption(512, true)
	});
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/key_management.js
function checkEcdhCryptoKey(key, usage) {
	if (key.algorithm.name !== "ECDH" && key.algorithm.name !== "X25519") throw new TypeError("CryptoKey does not support this operation, its algorithm.name must be ECDH or X25519");
	checkUsage(key, usage);
}
async function aeskwCryptoKey(key, alg, usage) {
	const expected = jweAlgorithm(alg).subtle;
	const cryptoKey = key instanceof Uint8Array ? await crypto.subtle.importKey("raw", key, "AES-KW", true, [usage]) : key;
	checkCryptoKey(cryptoKey, expected, usage);
	return cryptoKey;
}
async function aeskwWrap(alg, key, cek) {
	const cryptoKey = await aeskwCryptoKey(key, alg, "wrapKey");
	const cryptoKeyCek = await crypto.subtle.importKey("raw", cek, {
		hash: "SHA-256",
		name: "HMAC"
	}, true, ["sign"]);
	return new Uint8Array(await crypto.subtle.wrapKey("raw", cryptoKeyCek, cryptoKey, "AES-KW"));
}
async function aeskwUnwrap(alg, key, encryptedKey) {
	const cryptoKey = await aeskwCryptoKey(key, alg, "unwrapKey");
	const cryptoKeyCek = await crypto.subtle.unwrapKey("raw", encryptedKey, cryptoKey, "AES-KW", {
		hash: "SHA-256",
		name: "HMAC"
	}, true, ["sign"]);
	return new Uint8Array(await crypto.subtle.exportKey("raw", cryptoKeyCek));
}
function checkRsaKey(alg, key, usage) {
	checkCryptoKey(key, jweAlgorithm(alg).subtle, usage);
	checkModulusLength(alg, key);
}
function pbes2CryptoKey(key, alg) {
	if (key instanceof Uint8Array) return crypto.subtle.importKey("raw", key, "PBKDF2", false, ["deriveBits"]);
	checkCryptoKey(key, jweAlgorithm(alg).subtle, "deriveBits");
	return key;
}
async function deriveKey(p2s, alg, p2c, key) {
	if (!(p2s instanceof Uint8Array) || p2s.length < 8) throw new JWEInvalid("PBES2 Salt Input must be 8 or more octets");
	if (!Number.isSafeInteger(p2c) || Math.sign(p2c) !== 1) throw new JWEInvalid("PBES2 Count Input must be a positive integer");
	const salt = concat(encode$1(alg), Uint8Array.of(0), p2s);
	const keylen = parseInt(alg.slice(13, 16), 10);
	const subtleAlg = {
		hash: `SHA-${alg.slice(8, 11)}`,
		iterations: p2c,
		name: "PBKDF2",
		salt
	};
	const cryptoKey = await pbes2CryptoKey(key, alg);
	return new Uint8Array(await crypto.subtle.deriveBits(subtleAlg, cryptoKey, keylen));
}
function lengthAndInput(input) {
	return concat(uint32be(input.length), input);
}
async function concatKdf(Z, L, OtherInfo) {
	const dkLen = L >> 3;
	const hashLen = 32;
	const reps = Math.ceil(dkLen / hashLen);
	const dk = new Uint8Array(reps * hashLen);
	for (let i = 1; i <= reps; i++) {
		const hashResult = await digest("sha256", concat(uint32be(i), Z, OtherInfo));
		dk.set(hashResult, (i - 1) * hashLen);
	}
	return dk.slice(0, dkLen);
}
async function ecdhesDeriveKey(publicKey, privateKey, algorithm, keyLength, apu = /* @__PURE__ */ new Uint8Array(), apv = /* @__PURE__ */ new Uint8Array()) {
	checkEcdhCryptoKey(publicKey);
	checkEcdhCryptoKey(privateKey, "deriveBits");
	const otherInfo = concat(lengthAndInput(encode$1(algorithm)), lengthAndInput(apu), lengthAndInput(apv), uint32be(keyLength));
	return concatKdf(new Uint8Array(await crypto.subtle.deriveBits({
		name: publicKey.algorithm.name,
		public: publicKey
	}, privateKey, publicKey.algorithm.name === "X25519" ? 256 : Math.ceil(parseInt(publicKey.algorithm.namedCurve.slice(-3), 10) / 8) << 3)), keyLength, otherInfo);
}
function assertEcdhKey(key) {
	assertCryptoKey(key);
	const curve = key.algorithm.namedCurve;
	if (curve !== "P-256" && curve !== "P-384" && curve !== "P-521" && key.algorithm.name !== "X25519") throw new JOSENotSupported("ECDH with the provided key is not allowed or not supported by your javascript runtime");
}
function assertEncryptedKey(encryptedKey) {
	if (encryptedKey === void 0) throw new JWEInvalid("JWE Encrypted Key missing");
}
function assertNoEncryptedKey(encryptedKey) {
	if (encryptedKey !== void 0) throw new JWEInvalid("Encountered unexpected JWE Encrypted Key");
}
async function decryptKeyManagement(alg, enc, key, encryptedKey, joseHeader, options) {
	const entry = jweAlgorithm(alg);
	if (alg === "dir") {
		assertNoEncryptedKey(encryptedKey);
		return key;
	}
	switch (entry.subtle.name) {
		case "ECDH": {
			if (alg === "ECDH-ES") assertNoEncryptedKey(encryptedKey);
			if (!isObject(joseHeader.epk)) throw new JWEInvalid(`JOSE Header "epk" (Ephemeral Public Key) missing or invalid`);
			assertEcdhKey(key);
			const epk = await jwkToKey(entry, joseHeader.epk);
			let partyUInfo;
			let partyVInfo;
			if (joseHeader.apu !== void 0) {
				if (typeof joseHeader.apu !== "string") throw new JWEInvalid(`JOSE Header "apu" (Agreement PartyUInfo) invalid`);
				partyUInfo = decodeBase64url(joseHeader.apu, "apu", JWEInvalid);
			}
			if (joseHeader.apv !== void 0) {
				if (typeof joseHeader.apv !== "string") throw new JWEInvalid(`JOSE Header "apv" (Agreement PartyVInfo) invalid`);
				partyVInfo = decodeBase64url(joseHeader.apv, "apv", JWEInvalid);
			}
			const sharedSecret = await ecdhesDeriveKey(epk, key, alg === "ECDH-ES" ? enc.alg : alg, alg === "ECDH-ES" ? enc.cekBits : parseInt(alg.slice(-5, -2), 10), partyUInfo, partyVInfo);
			if (alg === "ECDH-ES") return sharedSecret;
			assertEncryptedKey(encryptedKey);
			return aeskwUnwrap(alg.slice(-6), sharedSecret, encryptedKey);
		}
		case "RSA-OAEP":
			assertEncryptedKey(encryptedKey);
			assertCryptoKey(key);
			checkRsaKey(alg, key, "decrypt");
			return new Uint8Array(await crypto.subtle.decrypt("RSA-OAEP", key, encryptedKey));
		case "PBKDF2": {
			assertEncryptedKey(encryptedKey);
			if (typeof joseHeader.p2c !== "number") throw new JWEInvalid(`JOSE Header "p2c" (PBES2 Count) missing or invalid`);
			const p2cLimit = options?.maxPBES2Count || 1e4;
			if (joseHeader.p2c > p2cLimit) throw new JWEInvalid(`JOSE Header "p2c" (PBES2 Count) out is of acceptable bounds`);
			if (typeof joseHeader.p2s !== "string") throw new JWEInvalid(`JOSE Header "p2s" (PBES2 Salt) missing or invalid`);
			const derived = await deriveKey(decodeBase64url(joseHeader.p2s, "p2s", JWEInvalid), alg, joseHeader.p2c, key);
			return aeskwUnwrap(alg.slice(-6), derived, encryptedKey);
		}
		case "AES-KW":
			assertEncryptedKey(encryptedKey);
			return aeskwUnwrap(alg, key, encryptedKey);
		case "AES-GCM": {
			assertEncryptedKey(encryptedKey);
			if (typeof joseHeader.iv !== "string") throw new JWEInvalid(`JOSE Header "iv" (Initialization Vector) missing or invalid`);
			if (typeof joseHeader.tag !== "string") throw new JWEInvalid(`JOSE Header "tag" (Authentication Tag) missing or invalid`);
			let iv;
			iv = decodeBase64url(joseHeader.iv, "iv", JWEInvalid);
			let tag;
			tag = decodeBase64url(joseHeader.tag, "tag", JWEInvalid);
			return decrypt(jweEncryption(alg.slice(0, -2)), key, encryptedKey, iv, tag, /* @__PURE__ */ new Uint8Array());
		}
	}
}
async function encryptKeyManagement(alg, enc, key, providedCek, providedParameters = {}) {
	let encryptedKey;
	let parameters;
	let cek;
	const entry = jweAlgorithm(alg);
	if (alg === "dir") return [
		key,
		void 0,
		void 0
	];
	switch (entry.subtle.name) {
		case "ECDH": {
			assertEcdhKey(key);
			const { apu, apv } = providedParameters;
			let ephemeralKey;
			if (providedParameters.epk) ephemeralKey = await prepareKey(entry, providedParameters.epk, "decrypt");
			else ephemeralKey = (await crypto.subtle.generateKey(key.algorithm, true, ["deriveBits"])).privateKey;
			const subtle = crypto.subtle;
			let exportableEpk = ephemeralKey;
			if (!exportableEpk.extractable) {
				if (typeof subtle.getPublicKey !== "function") throw new TypeError("CryptoKey for \"epk\" must be extractable");
				exportableEpk = await subtle.getPublicKey(ephemeralKey, []);
			}
			const { x, y, crv, kty } = await subtle.exportKey("jwk", exportableEpk);
			const sharedSecret = await ecdhesDeriveKey(key, ephemeralKey, alg === "ECDH-ES" ? enc.alg : alg, alg === "ECDH-ES" ? enc.cekBits : parseInt(alg.slice(-5, -2), 10), apu, apv);
			parameters = { epk: {
				x,
				crv,
				kty
			} };
			if (kty === "EC") parameters.epk.y = y;
			if (apu) parameters.apu = encode(apu);
			if (apv) parameters.apv = encode(apv);
			if (alg === "ECDH-ES") {
				cek = sharedSecret;
				break;
			}
			cek = providedCek || generateCek(enc);
			encryptedKey = await aeskwWrap(alg.slice(-6), sharedSecret, cek);
			break;
		}
		case "RSA-OAEP":
			cek = providedCek || generateCek(enc);
			assertCryptoKey(key);
			checkRsaKey(alg, key, "encrypt");
			encryptedKey = new Uint8Array(await crypto.subtle.encrypt("RSA-OAEP", key, cek));
			break;
		case "PBKDF2": {
			cek = providedCek || generateCek(enc);
			const { p2c = 2048, p2s = crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16)) } = providedParameters;
			const derived = await deriveKey(p2s, alg, p2c, key);
			encryptedKey = await aeskwWrap(alg.slice(-6), derived, cek);
			parameters = {
				p2c,
				p2s: encode(p2s)
			};
			break;
		}
		case "AES-KW":
			cek = providedCek || generateCek(enc);
			encryptedKey = await aeskwWrap(alg, key, cek);
			break;
		case "AES-GCM": {
			cek = providedCek || generateCek(enc);
			const { iv } = providedParameters;
			const wrapped = await encrypt(jweEncryption(alg.slice(0, -2)), cek, key, iv, /* @__PURE__ */ new Uint8Array());
			encryptedKey = wrapped.ciphertext;
			parameters = {
				iv: encode(wrapped.iv),
				tag: encode(wrapped.tag)
			};
			break;
		}
	}
	return [
		cek,
		encryptedKey,
		parameters
	];
}
var init_key_management = __esmMin((() => {
	init_base64url();
	init_key();
	init_jwk_to_key();
	init_jwe_algorithms();
	init_errors();
	init_helpers();
	init_content_encryption();
	init_type_checks();
	init_crypto_key();
	init_buffer_utils();
	init_is_key_like();
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/options.js
function validateAlgorithms(option, algorithms) {
	if (algorithms !== void 0 && (!Array.isArray(algorithms) || algorithms.some((s) => typeof s !== "string"))) throw new TypeError(`"${option}" option must be an array of strings`);
	if (!algorithms) return;
	return new Set(algorithms);
}
function validateCritDuplicates(Err, protectedHeader) {
	const { crit } = protectedHeader ?? {};
	if (Array.isArray(crit) && new Set(crit).size !== crit.length) throw new Err("\"crit\" (Critical) Header Parameter MUST NOT contain duplicate values");
}
function validateCrit(Err, recognizedDefault, recognizedOption, protectedHeader, joseHeader) {
	if (joseHeader.crit !== void 0 && protectedHeader?.crit === void 0) throw new Err("\"crit\" (Critical) Header Parameter MUST be integrity protected");
	if (!protectedHeader || protectedHeader.crit === void 0) return [];
	if (!Array.isArray(protectedHeader.crit) || protectedHeader.crit.length === 0 || protectedHeader.crit.some((input) => typeof input !== "string" || input.length === 0)) throw new Err("\"crit\" (Critical) Header Parameter MUST be an array of non-empty strings when present");
	const recognized = recognizedOption === void 0 ? recognizedDefault : {
		__proto__: null,
		...recognizedOption,
		...recognizedDefault
	};
	for (const parameter of protectedHeader.crit) {
		if (!(parameter in recognized)) throw new JOSENotSupported(`Extension Header Parameter "${parameter}" is not recognized`);
		if (!Object.hasOwn(joseHeader, parameter) || joseHeader[parameter] === void 0) throw new Err(`Extension Header Parameter "${parameter}" is missing`);
		if (recognized[parameter] && (!Object.hasOwn(protectedHeader, parameter) || protectedHeader[parameter] === void 0)) throw new Err(`Extension Header Parameter "${parameter}" MUST be integrity protected`);
	}
	return protectedHeader.crit;
}
var JWS_RECOGNIZED, JWE_RECOGNIZED;
var init_options = __esmMin((() => {
	init_errors();
	JWS_RECOGNIZED = {
		__proto__: null,
		b64: true
	};
	JWE_RECOGNIZED = { __proto__: null };
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/deflate.js
function supported(name) {
	if (typeof globalThis[name] === "undefined") throw new JOSENotSupported(`JWE "zip" (Compression Algorithm) Header Parameter requires the ${name} API.`);
}
async function compress(input) {
	supported("CompressionStream");
	const cs = new CompressionStream("deflate-raw");
	const writer = cs.writable.getWriter();
	writer.write(input).catch(() => {});
	writer.close().catch(() => {});
	const chunks = [];
	const reader = cs.readable.getReader();
	for (;;) {
		const { value, done } = await reader.read();
		if (done) break;
		chunks.push(value);
	}
	return concat(...chunks);
}
async function decompress(input, maxLength) {
	supported("DecompressionStream");
	const ds = new DecompressionStream("deflate-raw");
	const writer = ds.writable.getWriter();
	writer.write(input).catch(() => {});
	writer.close().catch(() => {});
	const chunks = [];
	let length = 0;
	const reader = ds.readable.getReader();
	for (;;) {
		const { value, done } = await reader.read();
		if (done) break;
		chunks.push(value);
		length += value.byteLength;
		if (maxLength !== Infinity && length > maxLength) throw new JWEInvalid("Decompressed plaintext exceeded the configured limit");
	}
	return concat(...chunks);
}
var init_deflate = __esmMin((() => {
	init_errors();
	init_buffer_utils();
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/jwe_decrypt.js
function checkShared(jwe) {
	const { ciphertext, protected: encodedProtected, unprotected } = jwe;
	if (jwe.iv !== void 0 && typeof jwe.iv !== "string") throw new JWEInvalid("JWE Initialization Vector incorrect type");
	if (typeof ciphertext !== "string") throw new JWEInvalid("JWE Ciphertext missing or incorrect type");
	if (jwe.tag !== void 0 && typeof jwe.tag !== "string") throw new JWEInvalid("JWE Authentication Tag incorrect type");
	if (encodedProtected !== void 0 && typeof encodedProtected !== "string") throw new JWEInvalid("JWE Protected Header incorrect type");
	if (jwe.aad !== void 0 && typeof jwe.aad !== "string") throw new JWEInvalid("JWE AAD incorrect type");
	if (unprotected !== void 0 && !isObject(unprotected)) throw new JWEInvalid("JWE Shared Unprotected Header incorrect type");
}
function checkRecipient(jwe) {
	const { encrypted_key: encryptedKey, header } = jwe;
	if (encryptedKey !== void 0 && typeof encryptedKey !== "string") throw new JWEInvalid("JWE Encrypted Key incorrect type");
	if (header !== void 0 && !isObject(header)) throw new JWEInvalid("JWE Per-Recipient Unprotected Header incorrect type");
	if (jwe.protected === void 0 && header === void 0 && jwe.unprotected === void 0) throw new JWEInvalid("JOSE Header missing");
}
function shareJWE(jwe) {
	const { protected: encodedProtected, ciphertext, iv, tag, aad } = jwe;
	let parsedProt;
	if (encodedProtected) parsedProt = parseJoseHeader(encodedProtected, JWEInvalid, "JWE Protected Header is invalid");
	const protectedHeader = encodedProtected !== void 0 ? encode$1(encodedProtected) : /* @__PURE__ */ new Uint8Array();
	return [
		parsedProt,
		decodeBase64url(ciphertext, "ciphertext", JWEInvalid),
		iv !== void 0 ? decodeBase64url(iv, "iv", JWEInvalid) : void 0,
		tag !== void 0 ? decodeBase64url(tag, "tag", JWEInvalid) : void 0,
		aad !== void 0 ? concat(protectedHeader, encode$1("."), encodeBase64url(aad, "aad", JWEInvalid)) : protectedHeader
	];
}
function decryptResult(jwe, decrypted) {
	const [plaintext, parsedProt, key, resolvedKey] = decrypted;
	const { protected: encodedProtected, aad, unprotected, header } = jwe;
	const result = { plaintext };
	if (encodedProtected !== void 0) result.protectedHeader = parsedProt;
	if (aad !== void 0) result.additionalAuthenticatedData = decodeBase64url(aad, "aad", JWEInvalid);
	if (unprotected !== void 0) result.sharedUnprotectedHeader = unprotected;
	if (header !== void 0) result.unprotectedHeader = header;
	if (resolvedKey) return {
		...result,
		key
	};
	return result;
}
function prepareDecrypt(options) {
	return [
		options && validateAlgorithms("keyManagementAlgorithms", options.keyManagementAlgorithms),
		options && validateAlgorithms("contentEncryptionAlgorithms", options.contentEncryptionAlgorithms),
		options
	];
}
async function decryptRecipient(jwe, token, shared, key) {
	const [keyManagementAlgorithms, contentEncryptionAlgorithms, options] = shared;
	const [parsedProt, ciphertext, iv, tag, additionalData] = token;
	const { encrypted_key: encodedKey, header, unprotected } = jwe;
	let joseHeader;
	if (header !== void 0 || unprotected !== void 0) {
		if (!isDisjoint(parsedProt, header, unprotected)) throw new JWEInvalid("JWE Protected, JWE Unprotected Header, and JWE Per-Recipient Unprotected Header Parameter names must be disjoint");
		joseHeader = {
			...parsedProt,
			...header,
			...unprotected
		};
	} else joseHeader = parsedProt ?? {};
	validateCrit(JWEInvalid, JWE_RECOGNIZED, options?.crit, parsedProt, joseHeader);
	if (joseHeader.zip !== void 0 && joseHeader.zip !== "DEF") throw new JOSENotSupported("Unsupported JWE \"zip\" (Compression Algorithm) Header Parameter value.");
	if (joseHeader.zip !== void 0 && !parsedProt?.zip) throw new JWEInvalid("JWE \"zip\" (Compression Algorithm) Header Parameter MUST be in a protected header.");
	const { alg, enc } = joseHeader;
	if (typeof alg !== "string" || !alg) throw new JWEInvalid("missing JWE Algorithm (alg) in JWE Header");
	if (typeof enc !== "string" || !enc) throw new JWEInvalid("missing JWE Encryption Algorithm (enc) in JWE Header");
	if (keyManagementAlgorithms && !keyManagementAlgorithms.has(alg) || !keyManagementAlgorithms && alg.startsWith("PBES2")) throw new JOSEAlgNotAllowed("\"alg\" (Algorithm) Header Parameter value not allowed");
	if (contentEncryptionAlgorithms && !contentEncryptionAlgorithms.has(enc)) throw new JOSEAlgNotAllowed("\"enc\" (Encryption Algorithm) Header Parameter value not allowed");
	const encEntry = jweEncryption(enc);
	let encryptedKey;
	if (encodedKey !== void 0) encryptedKey = decodeBase64url(encodedKey, "encrypted_key", JWEInvalid);
	let resolvedKey = false;
	if (typeof key === "function") {
		key = await key(parsedProt, jwe);
		resolvedKey = true;
	}
	const algEntry = jweAlgorithm(alg);
	const k = await prepareKey(alg === "dir" ? encEntry : algEntry, key, "decrypt");
	let cek;
	try {
		cek = await decryptKeyManagement(alg, encEntry, k, encryptedKey, joseHeader, options);
	} catch (err) {
		if (err instanceof TypeError || err instanceof JWEInvalid || err instanceof JOSENotSupported) throw err;
		cek = generateCek(encEntry);
	}
	let plaintext = await decrypt(encEntry, cek, ciphertext, iv, tag, additionalData);
	if (joseHeader.zip === "DEF") {
		const maxDecompressedLength = options?.maxDecompressedLength ?? 25e4;
		if (maxDecompressedLength === 0) throw new JOSENotSupported("JWE \"zip\" (Compression Algorithm) Header Parameter is not supported.");
		if (maxDecompressedLength !== Infinity && (!Number.isSafeInteger(maxDecompressedLength) || maxDecompressedLength < 1)) throw new TypeError("maxDecompressedLength must be 0, a positive safe integer, or Infinity");
		plaintext = await decompress(plaintext, maxDecompressedLength).catch((cause) => {
			if (cause instanceof JWEInvalid) throw cause;
			throw new JWEInvalid("Failed to decompress plaintext", { cause });
		});
	}
	return [
		plaintext,
		parsedProt,
		k,
		resolvedKey
	];
}
async function decryptJWE(jwe, shared, key) {
	return decryptRecipient(jwe, shareJWE(jwe), shared, key);
}
async function decryptCompact(jwe, shared, key) {
	if (jwe instanceof Uint8Array) jwe = decoder.decode(jwe);
	if (typeof jwe !== "string") throw new JWEInvalid("Compact JWE must be a string or Uint8Array");
	const { 0: protectedHeader, 1: encryptedKey, 2: iv, 3: ciphertext, 4: tag, length } = jwe.split(".");
	if (length !== 5) throw new JWEInvalid("Invalid Compact JWE");
	return decryptJWE({
		ciphertext,
		iv: iv || void 0,
		protected: protectedHeader,
		tag: tag || void 0,
		encrypted_key: encryptedKey || void 0
	}, shared, key);
}
var init_jwe_decrypt = __esmMin((() => {
	init_content_encryption();
	init_helpers();
	init_errors();
	init_type_checks();
	init_key_management();
	init_buffer_utils();
	init_options();
	init_key();
	init_jwe_algorithms();
	init_deflate();
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwe/compact/decrypt.js
async function compactDecrypt(jwe, key, options) {
	const decrypted = await decryptCompact(jwe, prepareDecrypt(options), key);
	const result = {
		plaintext: decrypted[0],
		protectedHeader: decrypted[1]
	};
	if (typeof key === "function") return {
		...result,
		key: decrypted[2]
	};
	return result;
}
var init_decrypt$3 = __esmMin((() => {
	init_jwe_decrypt();
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwe/flattened/decrypt.js
async function flattenedDecrypt(jwe, key, options) {
	if (!isObject(jwe)) throw new JWEInvalid("Flattened JWE must be an object");
	checkShared(jwe);
	checkRecipient(jwe);
	return decryptResult(jwe, await decryptJWE(jwe, prepareDecrypt(options), key));
}
var init_decrypt$2 = __esmMin((() => {
	init_errors();
	init_type_checks();
	init_jwe_decrypt();
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwe/general/decrypt.js
async function generalDecrypt(jwe, key, options) {
	if (!isObject(jwe)) throw new JWEInvalid("General JWE must be an object");
	if (!Array.isArray(jwe.recipients) || !jwe.recipients.every(isObject)) throw new JWEInvalid("JWE Recipients missing or incorrect type");
	if (!jwe.recipients.length) throw new JWEInvalid("JWE Recipients has no members");
	let shared;
	let token;
	try {
		checkShared(jwe);
		shared = prepareDecrypt(options);
		token = shareJWE(jwe);
	} catch {
		throw new JWEDecryptionFailed();
	}
	if (jwe.recipients.length > 1) for (const { header } of jwe.recipients) {
		const alg = token[0]?.alg ?? header?.alg ?? jwe.unprotected?.alg;
		if (alg === "dir" || alg === "ECDH-ES") throw new JWEInvalid(`"${alg}" alg may only have a single recipient`);
	}
	for (const recipient of jwe.recipients) try {
		const flattened = {
			aad: jwe.aad,
			ciphertext: jwe.ciphertext,
			encrypted_key: recipient.encrypted_key,
			header: recipient.header,
			iv: jwe.iv,
			protected: jwe.protected,
			tag: jwe.tag,
			unprotected: jwe.unprotected
		};
		checkRecipient(flattened);
		return decryptResult(flattened, await decryptRecipient(flattened, token, shared, key));
	} catch {}
	throw new JWEDecryptionFailed();
}
var init_decrypt$1 = __esmMin((() => {
	init_jwe_decrypt();
	init_errors();
	init_type_checks();
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/jwe_encrypt.js
function checkEncryptHeaders(input) {
	const [, protectedHeader, unprotectedHeader, sharedUnprotectedHeader, , , , , crit] = input;
	if (!isDisjoint(protectedHeader, unprotectedHeader, sharedUnprotectedHeader)) throw new JWEInvalid("JWE Protected, JWE Shared Unprotected and JWE Per-Recipient Header Parameter names must be disjoint");
	const joseHeader = {
		...protectedHeader,
		...unprotectedHeader,
		...sharedUnprotectedHeader
	};
	validateCrit(JWEInvalid, JWE_RECOGNIZED, crit, protectedHeader, joseHeader);
	if (joseHeader.zip !== void 0 && joseHeader.zip !== "DEF") throw new JOSENotSupported("Unsupported JWE \"zip\" (Compression Algorithm) Header Parameter value.");
	if (joseHeader.zip !== void 0 && !protectedHeader?.zip) throw new JWEInvalid("JWE \"zip\" (Compression Algorithm) Header Parameter MUST be in a protected header.");
	const { alg, enc } = joseHeader;
	if (typeof alg !== "string" || !alg) throw new JWEInvalid("JWE \"alg\" (Algorithm) Header Parameter missing or invalid");
	if (typeof enc !== "string" || !enc) throw new JWEInvalid("JWE \"enc\" (Encryption Algorithm) Header Parameter missing or invalid");
	return [
		joseHeader,
		alg,
		enc,
		jweEncryption(enc)
	];
}
async function encryptJWE(input, checked, key) {
	const [joseHeader, alg, , encEntry] = checked;
	const [inputPlaintext, inputProtectedHeader, inputUnprotectedHeader, sharedUnprotectedHeader, aad, providedCek, inputIv, keyManagementParameters, , unprotectedParameters] = input;
	let protectedHeader = inputProtectedHeader;
	let unprotectedHeader = inputUnprotectedHeader;
	if (providedCek && (alg === "dir" || alg === "ECDH-ES")) throw new TypeError(`setContentEncryptionKey cannot be called with JWE "alg" (Algorithm) Header ${alg}`);
	const algEntry = jweAlgorithm(alg);
	const [cek, encryptedKey, parameters] = await encryptKeyManagement(alg, encEntry, await prepareKey(alg === "dir" ? encEntry : algEntry, key, "encrypt"), providedCek, keyManagementParameters);
	if (parameters) if (unprotectedParameters) unprotectedHeader = unprotectedHeader ? {
		...unprotectedHeader,
		...parameters
	} : parameters;
	else protectedHeader = protectedHeader ? {
		...protectedHeader,
		...parameters
	} : parameters;
	let protectedHeaderS;
	let protectedHeaderB;
	if (protectedHeader) {
		protectedHeaderS = encode(JSON.stringify(protectedHeader));
		protectedHeaderB = encode$1(protectedHeaderS);
	} else {
		protectedHeaderS = "";
		protectedHeaderB = /* @__PURE__ */ new Uint8Array();
	}
	let additionalData;
	let aadMember;
	if (aad?.byteLength) {
		aadMember = encode(aad);
		additionalData = concat(protectedHeaderB, encode$1("."), encode$1(aadMember));
	} else additionalData = protectedHeaderB;
	let plaintext = inputPlaintext;
	if (joseHeader.zip === "DEF") plaintext = await compress(plaintext).catch((cause) => {
		throw new JWEInvalid("Failed to compress plaintext", { cause });
	});
	const { ciphertext, tag, iv } = await encrypt(encEntry, plaintext, cek, inputIv, additionalData);
	const jwe = { ciphertext: encode(ciphertext) };
	if (iv) jwe.iv = encode(iv);
	if (tag) jwe.tag = encode(tag);
	if (encryptedKey) jwe.encrypted_key = encode(encryptedKey);
	if (aadMember) jwe.aad = aadMember;
	if (protectedHeader) jwe.protected = protectedHeaderS;
	if (sharedUnprotectedHeader) jwe.unprotected = sharedUnprotectedHeader;
	if (unprotectedHeader) jwe.header = unprotectedHeader;
	return jwe;
}
async function createJWE(input, key) {
	return encryptJWE(input, checkEncryptHeaders(input), key);
}
var init_jwe_encrypt = __esmMin((() => {
	init_base64url();
	init_content_encryption();
	init_key_management();
	init_errors();
	init_type_checks();
	init_buffer_utils();
	init_options();
	init_key();
	init_jwe_algorithms();
	init_deflate();
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwe/flattened/encrypt.js
var FlattenedEncrypt;
var init_encrypt$3 = __esmMin((() => {
	init_helpers();
	init_errors();
	init_jwe_encrypt();
	init_options();
	FlattenedEncrypt = class {
		#plaintext;
		#protectedHeader;
		#sharedUnprotectedHeader;
		#unprotectedHeader;
		#aad;
		#cek;
		#iv;
		#keyManagementParameters;
		constructor(plaintext) {
			if (!(plaintext instanceof Uint8Array)) throw new TypeError("plaintext must be an instance of Uint8Array");
			this.#plaintext = plaintext;
		}
		setKeyManagementParameters(parameters) {
			assertNotSet(this.#keyManagementParameters, "setKeyManagementParameters");
			this.#keyManagementParameters = parameters;
			return this;
		}
		setProtectedHeader(protectedHeader) {
			assertNotSet(this.#protectedHeader, "setProtectedHeader");
			this.#protectedHeader = protectedHeader;
			return this;
		}
		setSharedUnprotectedHeader(sharedUnprotectedHeader) {
			assertNotSet(this.#sharedUnprotectedHeader, "setSharedUnprotectedHeader");
			this.#sharedUnprotectedHeader = sharedUnprotectedHeader;
			return this;
		}
		setUnprotectedHeader(unprotectedHeader) {
			assertNotSet(this.#unprotectedHeader, "setUnprotectedHeader");
			this.#unprotectedHeader = unprotectedHeader;
			return this;
		}
		setAdditionalAuthenticatedData(aad) {
			this.#aad = aad;
			return this;
		}
		setContentEncryptionKey(cek) {
			assertNotSet(this.#cek, "setContentEncryptionKey");
			this.#cek = cek;
			return this;
		}
		setInitializationVector(iv) {
			assertNotSet(this.#iv, "setInitializationVector");
			this.#iv = iv;
			return this;
		}
		async encrypt(key, options) {
			if (!this.#protectedHeader && !this.#unprotectedHeader && !this.#sharedUnprotectedHeader) throw new JWEInvalid("either setProtectedHeader, setUnprotectedHeader, or sharedUnprotectedHeader must be called before #encrypt()");
			validateCritDuplicates(JWEInvalid, this.#protectedHeader);
			return createJWE([
				this.#plaintext,
				this.#protectedHeader,
				this.#unprotectedHeader,
				this.#sharedUnprotectedHeader,
				this.#aad,
				this.#cek,
				this.#iv,
				this.#keyManagementParameters,
				options?.crit,
				options ? unprotected in options : false
			], key);
		}
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwe/general/encrypt.js
function copyOptionalMembers(flattened, jwe, recipient) {
	const { aad, protected: protectedHeader, unprotected, header } = flattened;
	if (aad) jwe.aad = aad;
	if (protectedHeader) jwe.protected = protectedHeader;
	if (unprotected) jwe.unprotected = unprotected;
	if (header) recipient.header = header;
}
var IndividualRecipient, GeneralEncrypt;
var init_encrypt$2 = __esmMin((() => {
	init_encrypt$3();
	init_helpers();
	init_errors();
	init_content_encryption();
	init_key_management();
	init_base64url();
	init_options();
	init_jwe_encrypt();
	init_key();
	init_jwe_algorithms();
	IndividualRecipient = class {
		#parent;
		state;
		constructor(enc, key, crit) {
			this.#parent = enc;
			this.state = [
				void 0,
				void 0,
				key,
				crit
			];
		}
		setUnprotectedHeader(unprotectedHeader) {
			assertNotSet(this.state[0], "setUnprotectedHeader");
			this.state[0] = unprotectedHeader;
			return this;
		}
		setKeyManagementParameters(parameters) {
			assertNotSet(this.state[1], "setKeyManagementParameters");
			this.state[1] = parameters;
			return this;
		}
		addRecipient(...args) {
			return this.#parent.addRecipient(...args);
		}
		encrypt(...args) {
			return this.#parent.encrypt(...args);
		}
		done() {
			return this.#parent;
		}
	};
	GeneralEncrypt = class {
		#plaintext;
		#recipients = [];
		#protectedHeader;
		#unprotectedHeader;
		#aad;
		constructor(plaintext) {
			this.#plaintext = plaintext;
		}
		addRecipient(key, options) {
			const recipient = new IndividualRecipient(this, key, options?.crit);
			this.#recipients.push(recipient);
			return recipient;
		}
		setProtectedHeader(protectedHeader) {
			assertNotSet(this.#protectedHeader, "setProtectedHeader");
			this.#protectedHeader = protectedHeader;
			return this;
		}
		setSharedUnprotectedHeader(sharedUnprotectedHeader) {
			assertNotSet(this.#unprotectedHeader, "setSharedUnprotectedHeader");
			this.#unprotectedHeader = sharedUnprotectedHeader;
			return this;
		}
		setAdditionalAuthenticatedData(aad) {
			this.#aad = aad;
			return this;
		}
		async encrypt() {
			if (!this.#recipients.length) throw new JWEInvalid("at least one recipient must be added");
			if (!(this.#plaintext instanceof Uint8Array)) throw new TypeError("plaintext must be an instance of Uint8Array");
			if (this.#recipients.length === 1) {
				const [recipient] = this.#recipients;
				const [unprotectedHeader, keyManagementParameters, key, crit] = recipient.state;
				const flattened = await new FlattenedEncrypt(this.#plaintext).setAdditionalAuthenticatedData(this.#aad).setProtectedHeader(this.#protectedHeader).setSharedUnprotectedHeader(this.#unprotectedHeader).setUnprotectedHeader(unprotectedHeader).setKeyManagementParameters(keyManagementParameters).encrypt(key, { crit });
				const jwe = {
					ciphertext: flattened.ciphertext,
					iv: flattened.iv,
					recipients: [{}],
					tag: flattened.tag
				};
				if (flattened.encrypted_key) jwe.recipients[0].encrypted_key = flattened.encrypted_key;
				copyOptionalMembers(flattened, jwe, jwe.recipients[0]);
				return jwe;
			}
			validateCritDuplicates(JWEInvalid, this.#protectedHeader);
			let enc;
			const inputs = [];
			const checked = [];
			for (let i = 0; i < this.#recipients.length; i++) {
				const [unprotectedHeader, keyManagementParameters, , crit] = this.#recipients[i].state;
				const input = [
					this.#plaintext,
					this.#protectedHeader,
					unprotectedHeader,
					this.#unprotectedHeader,
					this.#aad,
					void 0,
					void 0,
					keyManagementParameters,
					crit,
					true
				];
				const headers = checkEncryptHeaders(input);
				inputs.push(input);
				checked.push(headers);
				if (headers[1] === "dir" || headers[1] === "ECDH-ES") throw new JWEInvalid(`"${headers[1]}" alg may only have a single recipient`);
				if (!enc) enc = headers[2];
				else if (enc !== headers[2]) throw new JWEInvalid("JWE \"enc\" (Encryption Algorithm) Header Parameter must be the same for all recipients");
			}
			const cek = generateCek(checked[0][3]);
			const jwe = {
				ciphertext: "",
				recipients: []
			};
			for (let i = 0; i < this.#recipients.length; i++) {
				const [unprotectedHeader, keyManagementParameters, key] = this.#recipients[i].state;
				const target = {};
				jwe.recipients.push(target);
				if (i === 0) {
					inputs[0][5] = cek;
					const flattened = await encryptJWE(inputs[0], checked[0], key);
					jwe.ciphertext = flattened.ciphertext;
					jwe.iv = flattened.iv;
					jwe.tag = flattened.tag;
					target.encrypted_key = flattened.encrypted_key;
					copyOptionalMembers(flattened, jwe, target);
					continue;
				}
				const [, alg, , encEntry] = checked[i];
				const [, encryptedKey, parameters] = await encryptKeyManagement(alg, encEntry, await prepareKey(jweAlgorithm(alg), key, "encrypt"), cek, keyManagementParameters);
				target.encrypted_key = encode(encryptedKey);
				if (unprotectedHeader || parameters) target.header = {
					...unprotectedHeader,
					...parameters
				};
			}
			return jwe;
		}
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/signing.js
async function getSigKey(entry, key, usage) {
	if (key instanceof Uint8Array) return crypto.subtle.importKey("raw", key, entry.subtle, false, [usage]);
	checkCryptoKey(key, entry.subtle, usage);
	if (entry.minRsaBits) checkModulusLength(entry.alg, key);
	return key;
}
async function sign(entry, key, data) {
	const cryptoKey = await getSigKey(entry, key, "sign");
	const signature = await crypto.subtle.sign(entry.signing, cryptoKey, data);
	return new Uint8Array(signature);
}
async function verify(entry, key, signature, data) {
	const cryptoKey = await getSigKey(entry, key, "verify");
	try {
		return await crypto.subtle.verify(entry.signing, cryptoKey, signature, data);
	} catch {
		return false;
	}
}
var init_signing = __esmMin((() => {
	init_crypto_key();
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/jws_algorithms.js
function hmac(bits) {
	const subtle = {
		name: "HMAC",
		hash: `SHA-${bits}`
	};
	return {
		kty: ["oct"],
		secret: true,
		subtle,
		signing: subtle,
		usages: sig
	};
}
function rsa(bits, saltLength) {
	const subtle = {
		name: saltLength ? "RSA-PSS" : "RSASSA-PKCS1-v1_5",
		hash: `SHA-${bits}`
	};
	return {
		kty: ["RSA"],
		subtle,
		signing: saltLength ? {
			...subtle,
			saltLength
		} : subtle,
		usages: sig,
		minRsaBits: 2048
	};
}
function ecdsa(crv, bits) {
	return {
		kty: ["EC"],
		crv,
		subtle: {
			name: "ECDSA",
			namedCurve: crv
		},
		signing: {
			name: "ECDSA",
			hash: `SHA-${bits}`
		},
		usages: sig
	};
}
function eddsa() {
	const subtle = { name: "Ed25519" };
	return {
		kty: ["OKP"],
		crv: "Ed25519",
		subtle,
		signing: subtle,
		usages: sig
	};
}
function mldsa(bits) {
	const subtle = { name: `ML-DSA-${bits}` };
	return {
		kty: ["AKP"],
		subtle,
		signing: subtle,
		usages: sig
	};
}
function jwsAlgorithm(alg) {
	const entry = typeof alg === "string" ? JWS[alg] : void 0;
	if (!entry) throw new JOSENotSupported(`alg ${alg} is not supported either by JOSE or your javascript runtime`);
	return entry;
}
var sig, JWS;
var init_jws_algorithms = __esmMin((() => {
	init_errors();
	init_key_descriptor();
	sig = [["verify"], ["sign"]];
	JWS = table({
		HS256: hmac(256),
		HS384: hmac(384),
		HS512: hmac(512),
		RS256: rsa(256),
		RS384: rsa(384),
		RS512: rsa(512),
		PS256: rsa(256, 32),
		PS384: rsa(384, 48),
		PS512: rsa(512, 64),
		ES256: ecdsa("P-256", 256),
		ES384: ecdsa("P-384", 384),
		ES512: ecdsa("P-521", 512),
		EdDSA: eddsa(),
		Ed25519: eddsa(),
		"ML-DSA-44": mldsa(44),
		"ML-DSA-65": mldsa(65),
		"ML-DSA-87": mldsa(87)
	});
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/jws_verify.js
function verifyResult(jws, verified) {
	const [payload, parsedProt, , key, resolvedKey] = verified;
	const result = { payload };
	if (jws.protected !== void 0) result.protectedHeader = parsedProt;
	if (jws.header !== void 0) result.unprotectedHeader = jws.header;
	if (resolvedKey) return {
		...result,
		key
	};
	return result;
}
function prepareVerify(options) {
	return [options && validateAlgorithms("algorithms", options.algorithms), options?.crit];
}
async function verifySignature(jws, shared, key) {
	const { protected: encodedProtected, header, payload: inputPayload } = jws;
	let parsedProt = {};
	if (encodedProtected) parsedProt = parseJoseHeader(encodedProtected, JWSInvalid, "JWS Protected Header is invalid");
	let joseHeader;
	if (header !== void 0) {
		if (!isDisjoint(parsedProt, header)) throw new JWSInvalid("JWS Protected and JWS Unprotected Header Parameter names must be disjoint");
		joseHeader = {
			...parsedProt,
			...header
		};
	} else joseHeader = parsedProt;
	const extensions = validateCrit(JWSInvalid, JWS_RECOGNIZED, shared[1], parsedProt, joseHeader);
	let b64 = true;
	if (extensions.includes("b64")) {
		b64 = parsedProt.b64;
		if (typeof b64 !== "boolean") throw new JWSInvalid("The \"b64\" (base64url-encode payload) Header Parameter must be a boolean");
	}
	const { alg } = joseHeader;
	if (typeof alg !== "string" || !alg) throw new JWSInvalid("JWS \"alg\" (Algorithm) Header Parameter missing or invalid");
	if (shared[0] && !shared[0].has(alg)) throw new JOSEAlgNotAllowed("\"alg\" (Algorithm) Header Parameter value not allowed");
	if (b64) {
		if (typeof inputPayload !== "string") throw new JWSInvalid("JWS Payload must be a string");
	} else if (typeof inputPayload !== "string" && !(inputPayload instanceof Uint8Array)) throw new JWSInvalid("JWS Payload must be a string or an Uint8Array instance");
	let resolvedKey = false;
	if (typeof key === "function") {
		key = await key(parsedProt, jws);
		resolvedKey = true;
	}
	const entry = jwsAlgorithm(alg);
	const data = concat(encodedProtected !== void 0 ? encode$1(encodedProtected) : /* @__PURE__ */ new Uint8Array(), encode$1("."), typeof inputPayload === "string" ? b64 ? shared[2] ??= encodeBase64url(inputPayload, "payload", JWSInvalid) : encoder.encode(inputPayload) : inputPayload);
	const signature = decodeBase64url(jws.signature, "signature", JWSInvalid);
	const k = await prepareKey(entry, key, "verify");
	if (!await verify(entry, k, signature, data)) throw new JWSSignatureVerificationFailed();
	let payload;
	if (b64) payload = decodeBase64url(inputPayload, "payload", JWSInvalid);
	else if (typeof inputPayload === "string") payload = encoder.encode(inputPayload);
	else payload = inputPayload;
	return [
		payload,
		parsedProt,
		b64,
		k,
		resolvedKey
	];
}
async function verifyCompact(jws, shared, key) {
	if (jws instanceof Uint8Array) jws = decoder.decode(jws);
	if (typeof jws !== "string") throw new JWSInvalid("Compact JWS must be a string or Uint8Array");
	const { 0: protectedHeader, 1: payload, 2: signature, length } = jws.split(".");
	if (length !== 3) throw new JWSInvalid("Invalid Compact JWS");
	return verifySignature({
		payload,
		protected: protectedHeader,
		signature
	}, shared, key);
}
var init_jws_verify = __esmMin((() => {
	init_signing();
	init_jws_algorithms();
	init_errors();
	init_buffer_utils();
	init_helpers();
	init_type_checks();
	init_options();
	init_key();
}));
//#endregion
//#region node_modules/jose/dist/webapi/jws/compact/verify.js
async function compactVerify(jws, key, options) {
	const verified = await verifyCompact(jws, prepareVerify(options), key);
	const result = {
		payload: verified[0],
		protectedHeader: verified[1]
	};
	if (typeof key === "function") return {
		...result,
		key: verified[3]
	};
	return result;
}
var init_verify$3 = __esmMin((() => {
	init_jws_verify();
}));
//#endregion
//#region node_modules/jose/dist/webapi/jws/flattened/verify.js
async function flattenedVerify(jws, key, options) {
	if (!isObject(jws)) throw new JWSInvalid("Flattened JWS must be an object");
	if (jws.protected === void 0 && jws.header === void 0) throw new JWSInvalid("Flattened JWS must have either of the \"protected\" or \"header\" members");
	if (jws.protected !== void 0 && typeof jws.protected !== "string") throw new JWSInvalid("JWS Protected Header incorrect type");
	if (jws.payload === void 0) throw new JWSInvalid("JWS Payload missing");
	if (typeof jws.signature !== "string") throw new JWSInvalid("JWS Signature missing or incorrect type");
	if (jws.header !== void 0 && !isObject(jws.header)) throw new JWSInvalid("JWS Unprotected Header incorrect type");
	return verifyResult(jws, await verifySignature(jws, prepareVerify(options), key));
}
var init_verify$2 = __esmMin((() => {
	init_errors();
	init_type_checks();
	init_jws_verify();
}));
//#endregion
//#region node_modules/jose/dist/webapi/jws/general/verify.js
async function generalVerify(jws, key, options) {
	if (!isObject(jws)) throw new JWSInvalid("General JWS must be an object");
	const { signatures, payload } = jws;
	if (!Array.isArray(signatures) || !signatures.every(isObject)) throw new JWSInvalid("JWS Signatures missing or incorrect type");
	let shared;
	try {
		if (payload === void 0) throw new Error();
		shared = prepareVerify(options);
	} catch {
		throw new JWSSignatureVerificationFailed();
	}
	for (const signature of signatures) try {
		const { protected: encodedProtected, header, signature: encodedSignature } = signature;
		if (encodedProtected === void 0 && header === void 0) throw new Error();
		if (encodedProtected !== void 0 && typeof encodedProtected !== "string") throw new Error();
		if (typeof encodedSignature !== "string") throw new Error();
		if (header !== void 0 && !isObject(header)) throw new Error();
		return verifyResult(signature, await verifySignature({
			header,
			payload,
			protected: encodedProtected,
			signature: encodedSignature
		}, shared, key));
	} catch {}
	throw new JWSSignatureVerificationFailed();
}
var init_verify$1 = __esmMin((() => {
	init_jws_verify();
	init_errors();
	init_type_checks();
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/jwt_claims_set.js
function secs(str) {
	const matched = REGEX.exec(str);
	if (!matched || matched[4] && matched[1]) throw new TypeError("Invalid time period format");
	const value = parseFloat(matched[2]);
	const numericDate = Math.round(value * multipliers[matched[3][0].toLowerCase()]);
	if (matched[1] === "-" || matched[4] === "ago") return -numericDate;
	return numericDate;
}
function validateInput(label, input) {
	if (!Number.isFinite(input)) throw new TypeError(`Invalid ${label} input`);
	return input;
}
function numericDate(value, label) {
	if (typeof value === "number") return validateInput(label, value);
	if (value instanceof Date) return validateInput(label, epoch(value));
	return epoch(/* @__PURE__ */ new Date()) + secs(value);
}
function validateNumericDate(payload, claim, required = false) {
	const value = payload[claim];
	if (value === void 0 && !required) return void 0;
	if (typeof value !== "number") throw new JWTClaimValidationFailed(`"${claim}" claim must be a number`, payload, claim, "invalid");
	return value;
}
function unexpectedClaim(payload, claim) {
	throw new JWTClaimValidationFailed(`unexpected "${claim}" claim value`, payload, claim, checkFailed);
}
function validateClaimsSet(protectedHeader, encodedPayload, options = {}) {
	let payload;
	try {
		payload = JSON.parse(strictDecoder.decode(encodedPayload));
	} catch {}
	if (!isObject(payload)) throw new JWTInvalid("JWT Claims Set must be a top-level JSON object");
	const { typ } = options;
	if (typ && (typeof protectedHeader.typ !== "string" || normalizeTyp(protectedHeader.typ) !== normalizeTyp(typ))) throw new JWTClaimValidationFailed("unexpected \"typ\" JWT header value", payload, "typ", checkFailed);
	const { requiredClaims = [], issuer, subject, audience, maxTokenAge } = options;
	const presenceCheck = [...requiredClaims];
	if (maxTokenAge !== void 0) presenceCheck.push("iat");
	if (audience !== void 0) presenceCheck.push("aud");
	if (subject !== void 0) presenceCheck.push("sub");
	if (issuer !== void 0) presenceCheck.push("iss");
	for (const claim of new Set(presenceCheck.reverse())) if (!Object.hasOwn(payload, claim)) throw new JWTClaimValidationFailed(`missing required "${claim}" claim`, payload, claim, "missing");
	if (issuer !== void 0 && !(Array.isArray(issuer) ? issuer : [issuer]).includes(payload.iss)) unexpectedClaim(payload, "iss");
	if (subject !== void 0 && payload.sub !== subject) unexpectedClaim(payload, "sub");
	if (audience !== void 0 && !checkAudiencePresence(payload.aud, typeof audience === "string" ? [audience] : audience)) unexpectedClaim(payload, "aud");
	const { clockTolerance } = options;
	let tolerance = 0;
	if (typeof clockTolerance === "string") tolerance = secs(clockTolerance);
	else if (clockTolerance !== void 0) {
		if (typeof clockTolerance !== "number") throw new TypeError("Invalid clockTolerance option type");
		tolerance = clockTolerance;
	}
	validateInput("clockTolerance option", tolerance);
	const { currentDate } = options;
	const now = validateInput("currentDate option", epoch(currentDate || /* @__PURE__ */ new Date()));
	const iat = validateNumericDate(payload, "iat", maxTokenAge !== void 0);
	const nbf = validateNumericDate(payload, "nbf");
	if (nbf !== void 0) {
		if (nbf > now + tolerance) throw new JWTClaimValidationFailed("\"nbf\" claim timestamp check failed", payload, "nbf", checkFailed);
	}
	const exp = validateNumericDate(payload, "exp");
	if (exp !== void 0) {
		if (exp <= now - tolerance) throw new JWTExpired("\"exp\" claim timestamp check failed", payload, "exp", checkFailed);
	}
	if (maxTokenAge !== void 0) {
		const age = now - iat;
		const max = typeof maxTokenAge === "number" ? maxTokenAge : secs(maxTokenAge);
		if (age - tolerance > max) throw new JWTExpired("\"iat\" claim timestamp check failed (too far in the past)", payload, "iat", checkFailed);
		if (age < 0 - tolerance) throw new JWTClaimValidationFailed("\"iat\" claim timestamp check failed (it should be in the past)", payload, "iat", checkFailed);
	}
	return payload;
}
var epoch, multipliers, REGEX, checkFailed, normalizeTyp, checkAudiencePresence, JWTClaimsBuilder;
var init_jwt_claims_set = __esmMin((() => {
	init_errors();
	init_buffer_utils();
	init_type_checks();
	epoch = (date) => Math.floor(date.getTime() / 1e3);
	multipliers = {
		s: 1,
		m: 60,
		h: 3600,
		d: 86400,
		w: 604800,
		y: 31557600
	};
	REGEX = /^(\+|\-)? ?(\d+|\d+\.\d+) ?(seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)(?: (ago|from now))?$/i;
	checkFailed = "check_failed";
	normalizeTyp = (value) => {
		if (value.includes("/")) return value.toLowerCase();
		return `application/${value.toLowerCase()}`;
	};
	checkAudiencePresence = (audPayload, audOption) => {
		if (typeof audPayload === "string") return audOption.includes(audPayload);
		if (Array.isArray(audPayload)) return audOption.some((aud) => audPayload.includes(aud));
		return false;
	};
	JWTClaimsBuilder = class {
		#payload;
		constructor(payload) {
			if (!isObject(payload)) throw new TypeError("JWT Claims Set MUST be an object");
			this.#payload = structuredClone(payload);
		}
		data() {
			return encoder.encode(JSON.stringify(this.#payload));
		}
		get iss() {
			return this.#payload.iss;
		}
		set iss(value) {
			this.#payload.iss = value;
		}
		get sub() {
			return this.#payload.sub;
		}
		set sub(value) {
			this.#payload.sub = value;
		}
		get aud() {
			return this.#payload.aud;
		}
		set aud(value) {
			this.#payload.aud = value;
		}
		set jti(value) {
			this.#payload.jti = value;
		}
		set nbf(value) {
			this.#payload.nbf = numericDate(value, "setNotBefore");
		}
		set exp(value) {
			this.#payload.exp = numericDate(value, "setExpirationTime");
		}
		set iat(value) {
			if (value === void 0) this.#payload.iat = epoch(/* @__PURE__ */ new Date());
			else if (typeof value === "string") this.#payload.iat = validateInput("setIssuedAt", epoch(/* @__PURE__ */ new Date()) + secs(value));
			else this.#payload.iat = numericDate(value, "setIssuedAt");
		}
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwt/verify.js
async function jwtVerify(jwt, key, options) {
	const verified = await verifyCompact(jwt, prepareVerify(options), key);
	if (!verified[2]) throw new JWTInvalid("JWTs MUST NOT use unencoded payload");
	const result = {
		payload: validateClaimsSet(verified[1], verified[0], options),
		protectedHeader: verified[1]
	};
	if (typeof key === "function") return {
		...result,
		key: verified[3]
	};
	return result;
}
var init_verify = __esmMin((() => {
	init_jws_verify();
	init_jwt_claims_set();
	init_errors();
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwt/decrypt.js
async function jwtDecrypt(jwt, key, options) {
	const decrypted = await decryptCompact(jwt, prepareDecrypt(options), key);
	const protectedHeader = decrypted[1];
	const payload = validateClaimsSet(protectedHeader, decrypted[0], options);
	if (protectedHeader.iss !== void 0 && protectedHeader.iss !== payload.iss) throw new JWTClaimValidationFailed("replicated \"iss\" claim header parameter mismatch", payload, "iss", "mismatch");
	if (protectedHeader.sub !== void 0 && protectedHeader.sub !== payload.sub) throw new JWTClaimValidationFailed("replicated \"sub\" claim header parameter mismatch", payload, "sub", "mismatch");
	if (protectedHeader.aud !== void 0 && JSON.stringify(protectedHeader.aud) !== JSON.stringify(payload.aud)) throw new JWTClaimValidationFailed("replicated \"aud\" claim header parameter mismatch", payload, "aud", "mismatch");
	const result = {
		payload,
		protectedHeader
	};
	if (typeof key === "function") return {
		...result,
		key: decrypted[2]
	};
	return result;
}
var init_decrypt = __esmMin((() => {
	init_jwe_decrypt();
	init_jwt_claims_set();
	init_errors();
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwe/compact/encrypt.js
var CompactEncrypt;
var init_encrypt$1 = __esmMin((() => {
	init_encrypt$3();
	CompactEncrypt = class {
		#flattened;
		constructor(plaintext) {
			this.#flattened = new FlattenedEncrypt(plaintext);
		}
		setContentEncryptionKey(cek) {
			this.#flattened.setContentEncryptionKey(cek);
			return this;
		}
		setInitializationVector(iv) {
			this.#flattened.setInitializationVector(iv);
			return this;
		}
		setProtectedHeader(protectedHeader) {
			this.#flattened.setProtectedHeader(protectedHeader);
			return this;
		}
		setKeyManagementParameters(parameters) {
			this.#flattened.setKeyManagementParameters(parameters);
			return this;
		}
		async encrypt(key, options) {
			const jwe = await this.#flattened.encrypt(key, options);
			return [
				jwe.protected,
				jwe.encrypted_key,
				jwe.iv,
				jwe.ciphertext,
				jwe.tag
			].join(".");
		}
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/jws_sign.js
function unencodedPayload(protectedHeader) {
	return protectedHeader?.b64 === false && Array.isArray(protectedHeader.crit) && protectedHeader.crit.includes("b64");
}
async function createSignature(input, key) {
	const { protectedHeader, unprotectedHeader } = input;
	if (!protectedHeader && !unprotectedHeader) throw new JWSInvalid("either setProtectedHeader or setUnprotectedHeader must be called before #sign()");
	if (!isDisjoint(protectedHeader, unprotectedHeader)) throw new JWSInvalid("JWS Protected and JWS Unprotected Header Parameter names must be disjoint");
	const joseHeader = {
		...protectedHeader,
		...unprotectedHeader
	};
	validateCritDuplicates(JWSInvalid, protectedHeader);
	const extensions = validateCrit(JWSInvalid, JWS_RECOGNIZED, input.crit, protectedHeader, joseHeader);
	let b64 = true;
	if (extensions.includes("b64")) {
		b64 = protectedHeader.b64;
		if (typeof b64 !== "boolean") throw new JWSInvalid("The \"b64\" (base64url-encode payload) Header Parameter must be a boolean");
	}
	const { alg } = joseHeader;
	if (typeof alg !== "string" || !alg) throw new JWSInvalid("JWS \"alg\" (Algorithm) Header Parameter missing or invalid");
	const entry = jwsAlgorithm(alg);
	let payloadS;
	let payloadB;
	if (b64) {
		const encoded = input.encoded ??= [];
		encoded[0] ??= encode(input.payload);
		encoded[1] ??= encode$1(encoded[0]);
		payloadS = encoded[0];
		payloadB = encoded[1];
	} else {
		payloadB = input.payload;
		payloadS = "";
	}
	let protectedHeaderString;
	let protectedHeaderBytes;
	if (protectedHeader) {
		protectedHeaderString = encode(JSON.stringify(protectedHeader));
		protectedHeaderBytes = encode$1(protectedHeaderString);
	} else {
		protectedHeaderString = "";
		protectedHeaderBytes = /* @__PURE__ */ new Uint8Array();
	}
	const data = concat(protectedHeaderBytes, encode$1("."), payloadB);
	const jws = {
		signature: encode(await sign(entry, await prepareKey(entry, key, "sign"), data)),
		payload: payloadS
	};
	if (protectedHeader) jws.protected = protectedHeaderString;
	if (unprotectedHeader) jws.header = unprotectedHeader;
	return jws;
}
var init_jws_sign = __esmMin((() => {
	init_base64url();
	init_signing();
	init_jws_algorithms();
	init_type_checks();
	init_errors();
	init_buffer_utils();
	init_options();
	init_key();
}));
//#endregion
//#region node_modules/jose/dist/webapi/jws/flattened/sign.js
var FlattenedSign;
var init_sign$3 = __esmMin((() => {
	init_jws_sign();
	init_helpers();
	FlattenedSign = class {
		#payload;
		#protectedHeader;
		#unprotectedHeader;
		constructor(payload) {
			if (!(payload instanceof Uint8Array)) throw new TypeError("payload must be an instance of Uint8Array");
			this.#payload = payload;
		}
		setProtectedHeader(protectedHeader) {
			assertNotSet(this.#protectedHeader, "setProtectedHeader");
			this.#protectedHeader = protectedHeader;
			return this;
		}
		setUnprotectedHeader(unprotectedHeader) {
			assertNotSet(this.#unprotectedHeader, "setUnprotectedHeader");
			this.#unprotectedHeader = unprotectedHeader;
			return this;
		}
		async sign(key, options) {
			return createSignature({
				payload: this.#payload,
				protectedHeader: this.#protectedHeader,
				unprotectedHeader: this.#unprotectedHeader,
				crit: options?.crit
			}, key);
		}
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/jws/compact/sign.js
var CompactSign;
var init_sign$2 = __esmMin((() => {
	init_sign$3();
	init_jws_sign();
	CompactSign = class {
		#flattened;
		#protectedHeader;
		constructor(payload) {
			this.#flattened = new FlattenedSign(payload);
		}
		setProtectedHeader(protectedHeader) {
			this.#flattened.setProtectedHeader(protectedHeader);
			this.#protectedHeader = protectedHeader;
			return this;
		}
		async sign(key, options) {
			if (unencodedPayload(this.#protectedHeader)) throw new TypeError("use the flattened module for creating JWS with b64: false");
			const jws = await this.#flattened.sign(key, options);
			return `${jws.protected}.${jws.payload}.${jws.signature}`;
		}
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/jws/general/sign.js
var IndividualSignature, GeneralSign;
var init_sign$1 = __esmMin((() => {
	init_jws_sign();
	init_errors();
	init_helpers();
	IndividualSignature = class {
		#parent;
		state;
		constructor(sig, key, options) {
			this.#parent = sig;
			this.state = [
				void 0,
				void 0,
				key,
				options?.crit
			];
		}
		setProtectedHeader(protectedHeader) {
			assertNotSet(this.state[0], "setProtectedHeader");
			this.state[0] = protectedHeader;
			return this;
		}
		setUnprotectedHeader(unprotectedHeader) {
			assertNotSet(this.state[1], "setUnprotectedHeader");
			this.state[1] = unprotectedHeader;
			return this;
		}
		addSignature(...args) {
			return this.#parent.addSignature(...args);
		}
		sign(...args) {
			return this.#parent.sign(...args);
		}
		done() {
			return this.#parent;
		}
	};
	GeneralSign = class {
		#payload;
		#signatures = [];
		constructor(payload) {
			this.#payload = payload;
		}
		addSignature(key, options) {
			const signature = new IndividualSignature(this, key, options);
			this.#signatures.push(signature);
			return signature;
		}
		async sign() {
			if (!this.#signatures.length) throw new JWSInvalid("at least one signature must be added");
			if (!(this.#payload instanceof Uint8Array)) throw new TypeError("payload must be an instance of Uint8Array");
			const jws = {
				signatures: [],
				payload: ""
			};
			const encoded = [];
			for (let i = 0; i < this.#signatures.length; i++) {
				const [protectedHeader, unprotectedHeader, key, crit] = this.#signatures[i].state;
				const { payload, ...rest } = await createSignature({
					payload: this.#payload,
					protectedHeader,
					unprotectedHeader,
					crit,
					encoded
				}, key);
				if (i === 0) jws.payload = payload;
				else if (jws.payload !== payload) throw new JWSInvalid("inconsistent use of JWS Unencoded Payload (RFC7797)");
				jws.signatures.push(rest);
			}
			return jws;
		}
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwt/sign.js
var SignJWT;
var init_sign = __esmMin((() => {
	init_sign$2();
	init_jws_sign();
	init_errors();
	init_jwt_claims_set();
	SignJWT = class {
		#protectedHeader;
		#jwt;
		constructor(payload = {}) {
			this.#jwt = new JWTClaimsBuilder(payload);
		}
		setIssuer(issuer) {
			this.#jwt.iss = issuer;
			return this;
		}
		setSubject(subject) {
			this.#jwt.sub = subject;
			return this;
		}
		setAudience(audience) {
			this.#jwt.aud = audience;
			return this;
		}
		setJti(jwtId) {
			this.#jwt.jti = jwtId;
			return this;
		}
		setNotBefore(input) {
			this.#jwt.nbf = input;
			return this;
		}
		setExpirationTime(input) {
			this.#jwt.exp = input;
			return this;
		}
		setIssuedAt(input) {
			this.#jwt.iat = input;
			return this;
		}
		setProtectedHeader(protectedHeader) {
			this.#protectedHeader = protectedHeader;
			return this;
		}
		async sign(key, options) {
			const sig = new CompactSign(this.#jwt.data());
			sig.setProtectedHeader(this.#protectedHeader);
			if (unencodedPayload(this.#protectedHeader)) throw new JWTInvalid("JWTs MUST NOT use unencoded payload");
			return sig.sign(key, options);
		}
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwt/encrypt.js
var EncryptJWT;
var init_encrypt = __esmMin((() => {
	init_encrypt$1();
	init_jwt_claims_set();
	init_helpers();
	EncryptJWT = class {
		#cek;
		#iv;
		#keyManagementParameters;
		#protectedHeader;
		#replicateIssuerAsHeader;
		#replicateSubjectAsHeader;
		#replicateAudienceAsHeader;
		#jwt;
		constructor(payload = {}) {
			this.#jwt = new JWTClaimsBuilder(payload);
		}
		setIssuer(issuer) {
			this.#jwt.iss = issuer;
			return this;
		}
		setSubject(subject) {
			this.#jwt.sub = subject;
			return this;
		}
		setAudience(audience) {
			this.#jwt.aud = audience;
			return this;
		}
		setJti(jwtId) {
			this.#jwt.jti = jwtId;
			return this;
		}
		setNotBefore(input) {
			this.#jwt.nbf = input;
			return this;
		}
		setExpirationTime(input) {
			this.#jwt.exp = input;
			return this;
		}
		setIssuedAt(input) {
			this.#jwt.iat = input;
			return this;
		}
		setProtectedHeader(protectedHeader) {
			assertNotSet(this.#protectedHeader, "setProtectedHeader");
			this.#protectedHeader = protectedHeader;
			return this;
		}
		setKeyManagementParameters(parameters) {
			assertNotSet(this.#keyManagementParameters, "setKeyManagementParameters");
			this.#keyManagementParameters = parameters;
			return this;
		}
		setContentEncryptionKey(cek) {
			assertNotSet(this.#cek, "setContentEncryptionKey");
			this.#cek = cek;
			return this;
		}
		setInitializationVector(iv) {
			assertNotSet(this.#iv, "setInitializationVector");
			this.#iv = iv;
			return this;
		}
		replicateIssuerAsHeader() {
			this.#replicateIssuerAsHeader = true;
			return this;
		}
		replicateSubjectAsHeader() {
			this.#replicateSubjectAsHeader = true;
			return this;
		}
		replicateAudienceAsHeader() {
			this.#replicateAudienceAsHeader = true;
			return this;
		}
		async encrypt(key, options) {
			const enc = new CompactEncrypt(this.#jwt.data());
			if (this.#protectedHeader && (this.#replicateIssuerAsHeader || this.#replicateSubjectAsHeader || this.#replicateAudienceAsHeader)) this.#protectedHeader = {
				...this.#protectedHeader,
				iss: this.#replicateIssuerAsHeader ? this.#jwt.iss : void 0,
				sub: this.#replicateSubjectAsHeader ? this.#jwt.sub : void 0,
				aud: this.#replicateAudienceAsHeader ? this.#jwt.aud : void 0
			};
			enc.setProtectedHeader(this.#protectedHeader);
			if (this.#iv) enc.setInitializationVector(this.#iv);
			if (this.#cek) enc.setContentEncryptionKey(this.#cek);
			if (this.#keyManagementParameters) enc.setKeyManagementParameters(this.#keyManagementParameters);
			return enc.encrypt(key, options);
		}
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/key_algorithm.js
function unsupportedAlg(source = "JWK \"alg\" (Algorithm) Parameter") {
	throw new JOSENotSupported(`Invalid or unsupported ${source} value`);
}
function keyAlgorithm(alg, source) {
	return (typeof alg === "string" ? JWS[alg] ?? JWE[alg] : void 0) ?? unsupportedAlg(source);
}
var algArgument;
var init_key_algorithm = __esmMin((() => {
	init_errors();
	init_jws_algorithms();
	init_jwe_algorithms();
	algArgument = "\"alg\" (Algorithm)";
}));
//#endregion
//#region node_modules/jose/dist/webapi/lib/asn1.js
function parseKeyHeader(state, keyFormat) {
	expectTag(state, 48, `Invalid ${keyFormat === "spki" ? "SPKI" : "PKCS#8"} structure`);
	parseLength(state);
	if (keyFormat === "pkcs8") {
		expectTag(state, 2, "Expected version field");
		const length = parseLength(state);
		state.pos += length;
	}
	expectTag(state, 48, "Expected algorithm identifier");
	parseLength(state);
}
function spkiFromX509(buf) {
	const state = createASN1State(buf);
	expectTag(state, 48, "Invalid certificate structure");
	parseLength(state);
	expectTag(state, 48, "Invalid tbsCertificate structure");
	parseLength(state);
	if (buf[state.pos] === 160) skipElement(state, 6);
	else skipElement(state, 5);
	const spkiStart = state.pos;
	expectTag(state, 48, "Invalid SPKI structure");
	const spkiContentLen = parseLength(state);
	return buf.subarray(spkiStart, spkiStart + spkiContentLen + (state.pos - spkiStart));
}
var formatPEM, genericExport, toSPKI, toPKCS8, bytesEqual, createASN1State, readByte, parseLength, skipElement, expectTag, getSubarray, parseAlgorithmOID, parseECAlgorithmIdentifier, genericImport, processPEMData, fromPKCS8, fromSPKI, fromX509;
var init_asn1 = __esmMin((() => {
	init_invalid_key_input();
	init_base64();
	init_errors();
	init_key_algorithm();
	init_is_key_like();
	formatPEM = (b64, descriptor) => {
		return `-----BEGIN ${descriptor}-----\n${(b64.match(/.{1,64}/g) || []).join("\n")}\n-----END ${descriptor}-----`;
	};
	genericExport = async (keyType, keyFormat, key) => {
		if (isKeyObject(key)) {
			if (key.type !== keyType) throw new TypeError(`key is not a ${keyType} key`);
			return key.export({
				format: "pem",
				type: keyFormat
			});
		}
		if (!isCryptoKey(key)) throw new TypeError(invalidKeyInput(key, "CryptoKey", "KeyObject"));
		if (!key.extractable) throw new TypeError("CryptoKey is not extractable");
		if (key.type !== keyType) throw new TypeError(`key is not a ${keyType} key`);
		return formatPEM(encodeBase64(new Uint8Array(await crypto.subtle.exportKey(keyFormat, key))), `${keyType.toUpperCase()} KEY`);
	};
	toSPKI = (key) => genericExport("public", "spki", key);
	toPKCS8 = (key) => genericExport("private", "pkcs8", key);
	bytesEqual = (a, b) => {
		if (a.byteLength !== b.length) return false;
		for (let i = 0; i < a.byteLength; i++) if (a[i] !== b[i]) return false;
		return true;
	};
	createASN1State = (data) => ({
		data,
		pos: 0
	});
	readByte = (state) => {
		const byte = state.data[state.pos++];
		if (byte === void 0) throw new Error("Unexpected end of ASN.1 input");
		return byte;
	};
	parseLength = (state) => {
		const first = readByte(state);
		if (first & 128) {
			const lengthOfLen = first & 127;
			let length = 0;
			for (let i = 0; i < lengthOfLen; i++) length = length << 8 | readByte(state);
			return length;
		}
		return first;
	};
	skipElement = (state, count = 1) => {
		while (count-- > 0) {
			state.pos++;
			const length = parseLength(state);
			state.pos += length;
		}
	};
	expectTag = (state, expectedTag, errorMessage) => {
		if (readByte(state) !== expectedTag) throw new Error(errorMessage);
	};
	getSubarray = (state, length) => {
		if (length < 0 || state.pos + length > state.data.length) throw new Error("Unexpected end of ASN.1 input");
		const result = state.data.subarray(state.pos, state.pos + length);
		state.pos += length;
		return result;
	};
	parseAlgorithmOID = (state) => {
		expectTag(state, 6, "Expected algorithm OID");
		const oidLen = parseLength(state);
		return getSubarray(state, oidLen);
	};
	parseECAlgorithmIdentifier = (state) => {
		const algOid = parseAlgorithmOID(state);
		if (bytesEqual(algOid, [
			43,
			101,
			110
		])) return "X25519";
		if (!bytesEqual(algOid, [
			42,
			134,
			72,
			206,
			61,
			2,
			1
		])) throw new Error("Unsupported key algorithm");
		expectTag(state, 6, "Expected curve OID");
		const curveOidLen = parseLength(state);
		const curveOid = getSubarray(state, curveOidLen);
		if (bytesEqual(curveOid, [
			42,
			134,
			72,
			206,
			61,
			3,
			1,
			7
		])) return "P-256";
		if (bytesEqual(curveOid, [
			43,
			129,
			4,
			0,
			34
		])) return "P-384";
		if (bytesEqual(curveOid, [
			43,
			129,
			4,
			0,
			35
		])) return "P-521";
		throw new Error("Unsupported named curve");
	};
	genericImport = async (keyFormat, keyData, alg, options) => {
		const entry = keyAlgorithm(alg, algArgument);
		if (entry.secret) unsupportedAlg(algArgument);
		const isPublic = keyFormat === "spki";
		let algorithm;
		if (entry.resolve) try {
			const state = createASN1State(keyData);
			parseKeyHeader(state, keyFormat);
			algorithm = entry.resolve({ crv: parseECAlgorithmIdentifier(state) });
		} catch {
			throw new JOSENotSupported("Invalid or unsupported key format");
		}
		else algorithm = entry.subtle;
		return crypto.subtle.importKey(keyFormat, keyData, algorithm, options?.extractable ?? isPublic, entry.usages[isPublic ? 0 : 1]);
	};
	processPEMData = (pem, pattern) => {
		return decodeBase64(pem.replace(pattern, ""));
	};
	fromPKCS8 = (pem, alg, options) => {
		const keyData = processPEMData(pem, /(?:-----(?:BEGIN|END) PRIVATE KEY-----|\s)/g);
		return genericImport("pkcs8", keyData, alg, options);
	};
	fromSPKI = (pem, alg, options) => {
		const keyData = processPEMData(pem, /(?:-----(?:BEGIN|END) PUBLIC KEY-----|\s)/g);
		return genericImport("spki", keyData, alg, options);
	};
	fromX509 = (pem, alg, options) => {
		let spki;
		try {
			spki = spkiFromX509(processPEMData(pem, /(?:-----(?:BEGIN|END) CERTIFICATE-----|\s)/g));
		} catch (cause) {
			throw new TypeError("Failed to parse the X.509 certificate", { cause });
		}
		return genericImport("spki", spki, alg, options);
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/key/export.js
function omitUndefinedProperties(jwk) {
	return Object.fromEntries(Object.entries(jwk).filter(([, value]) => value !== void 0));
}
async function keyToJWK(key) {
	if (isKeyObject(key)) if (key.type === "secret") key = key.export();
	else return key.export({ format: "jwk" });
	if (key instanceof Uint8Array) return {
		kty: "oct",
		k: encode(key)
	};
	if (!isCryptoKey(key)) throw new TypeError(invalidKeyInput(key, "CryptoKey", "KeyObject", "Uint8Array"));
	if (!key.extractable) throw new TypeError("non-extractable CryptoKey cannot be exported as a JWK");
	const { ext, key_ops, alg, use, ...jwk } = omitUndefinedProperties(await crypto.subtle.exportKey("jwk", key));
	if (jwk.kty === "AKP") jwk.alg = alg;
	return jwk;
}
function exportSPKI(key) {
	return toSPKI(key);
}
function exportPKCS8(key) {
	return toPKCS8(key);
}
function exportJWK(key) {
	return keyToJWK(key);
}
var init_export = __esmMin((() => {
	init_asn1();
	init_invalid_key_input();
	init_base64url();
	init_is_key_like();
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwk/thumbprint.js
async function calculateJwkThumbprint(key, digestAlgorithm) {
	let jwk;
	if (isJWK(key)) jwk = key;
	else if (isKeyLike(key)) jwk = await exportJWK(key);
	else throw new TypeError(invalidKeyInput(key, "CryptoKey", "KeyObject", "JSON Web Key"));
	digestAlgorithm ??= "sha256";
	if (digestAlgorithm !== "sha256" && digestAlgorithm !== "sha384" && digestAlgorithm !== "sha512") throw new TypeError("digestAlgorithm must one of \"sha256\", \"sha384\", or \"sha512\"");
	let components;
	switch (jwk.kty) {
		case "AKP":
			check(jwk.alg, "\"alg\" (Algorithm) Parameter");
			check(jwk.pub, "\"pub\" (Public key) Parameter");
			components = {
				alg: jwk.alg,
				kty: jwk.kty,
				pub: jwk.pub
			};
			break;
		case "EC":
			check(jwk.crv, "\"crv\" (Curve) Parameter");
			check(jwk.x, "\"x\" (X Coordinate) Parameter");
			check(jwk.y, "\"y\" (Y Coordinate) Parameter");
			components = {
				crv: jwk.crv,
				kty: jwk.kty,
				x: jwk.x,
				y: jwk.y
			};
			break;
		case "OKP":
			check(jwk.crv, "\"crv\" (Subtype of Key Pair) Parameter");
			check(jwk.x, "\"x\" (Public Key) Parameter");
			components = {
				crv: jwk.crv,
				kty: jwk.kty,
				x: jwk.x
			};
			break;
		case "RSA":
			check(jwk.e, "\"e\" (Exponent) Parameter");
			check(jwk.n, "\"n\" (Modulus) Parameter");
			components = {
				e: jwk.e,
				kty: jwk.kty,
				n: jwk.n
			};
			break;
		case "oct":
			check(jwk.k, "\"k\" (Key Value) Parameter");
			components = {
				k: jwk.k,
				kty: jwk.kty
			};
			break;
		default: throw new JOSENotSupported("\"kty\" (Key Type) Parameter missing or unsupported");
	}
	const data = encode$1(JSON.stringify(components));
	return encode(await digest(digestAlgorithm, data));
}
async function calculateJwkThumbprintUri(key, digestAlgorithm) {
	digestAlgorithm ??= "sha256";
	const thumbprint = await calculateJwkThumbprint(key, digestAlgorithm);
	return `urn:ietf:params:oauth:jwk-thumbprint:sha-${digestAlgorithm.slice(-3)}:${thumbprint}`;
}
var check;
var init_thumbprint = __esmMin((() => {
	init_helpers();
	init_base64url();
	init_errors();
	init_buffer_utils();
	init_is_key_like();
	init_type_checks();
	init_export();
	init_invalid_key_input();
	check = (value, description) => {
		if (typeof value !== "string" || !value) throw new JWKInvalid(`${description} missing or invalid`);
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwk/embedded.js
async function EmbeddedJWK(protectedHeader, token) {
	const joseHeader = {
		...protectedHeader,
		...token?.header
	};
	if (!isObject(joseHeader.jwk)) throw new JWSInvalid("\"jwk\" (JSON Web Key) Header Parameter must be a JSON object");
	const key = await jwkToKey(jwsAlgorithm(joseHeader.alg), {
		...joseHeader.jwk,
		ext: true
	});
	if (key.type !== "public") throw new JWSInvalid("\"jwk\" (JSON Web Key) Header Parameter must be a public key");
	return key;
}
var init_embedded = __esmMin((() => {
	init_jwk_to_key();
	init_jws_algorithms();
	init_type_checks();
	init_errors();
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwks/local.js
function signatureAlgorithm(alg) {
	const entry = typeof alg === "string" ? JWS[alg] : void 0;
	if (!entry || entry.secret) throw new JOSENotSupported("Unsupported \"alg\" value for a JSON Web Key Set");
	return entry;
}
function isJWKSLike(jwks) {
	if (!jwks || typeof jwks !== "object") return false;
	const { keys } = jwks;
	return Array.isArray(keys) && keys.every(isObject);
}
async function importWithAlgCache(cache, jwk, entry) {
	const cached = cache.get(jwk) || cache.set(jwk, { __proto__: null }).get(jwk);
	if (cached[entry.alg] === void 0) {
		const key = await jwkToKey(entry, {
			...jwk,
			alg: entry.alg,
			ext: true
		});
		if (key.type !== "public") throw new JWKSInvalid("JSON Web Key Set members must be public keys");
		cached[entry.alg] = key;
	}
	return cached[entry.alg];
}
function createLocalJWKSet(jwks) {
	const set = new LocalJWKSetImpl(jwks);
	const localJWKSet = async (protectedHeader, token) => set.getKey(protectedHeader, token);
	Object.defineProperty(localJWKSet, "jwks", { value: () => structuredClone(set.jwks()) });
	return localJWKSet;
}
var LocalJWKSetImpl;
var init_local = __esmMin((() => {
	init_jwk_to_key();
	init_jws_algorithms();
	init_errors();
	init_type_checks();
	LocalJWKSetImpl = class {
		#jwks;
		#cached = /* @__PURE__ */ new WeakMap();
		constructor(jwks) {
			if (!isJWKSLike(jwks)) throw new JWKSInvalid("JSON Web Key Set malformed");
			this.#jwks = structuredClone(jwks);
		}
		jwks() {
			return this.#jwks;
		}
		async getKey(protectedHeader, token) {
			const { alg, kid } = {
				...protectedHeader,
				...token?.header
			};
			const entry = signatureAlgorithm(alg);
			const candidates = this.#jwks.keys.filter((jwk) => entry.kty.includes(jwk.kty) && (typeof kid !== "string" || kid === jwk.kid) && (!(typeof jwk.alg === "string" || jwk.kty === "AKP") || alg === jwk.alg) && (typeof jwk.use !== "string" || jwk.use === "sig") && (!Array.isArray(jwk.key_ops) || jwk.key_ops.includes("verify")) && (!entry.crv || jwk.crv === entry.crv));
			const { 0: jwk, length } = candidates;
			if (length === 0) throw new JWKSNoMatchingKey();
			if (length !== 1) {
				const error = new JWKSMultipleMatchingKeys();
				const _cached = this.#cached;
				error[Symbol.asyncIterator] = async function* () {
					for (const jwk of candidates) try {
						yield await importWithAlgCache(_cached, jwk, entry);
					} catch {}
				};
				throw error;
			}
			return importWithAlgCache(this.#cached, jwk, entry);
		}
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwks/remote.js
function isCloudflareWorkers() {
	return typeof WebSocketPair !== "undefined" || typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers" || typeof EdgeRuntime !== "undefined" && EdgeRuntime === "vercel";
}
async function fetchJwks(url, headers, signal, fetchImpl = fetch) {
	const response = await fetchImpl(url, {
		method: "GET",
		signal,
		redirect: "manual",
		headers
	}).catch((err) => {
		if (err.name === "TimeoutError") throw new JWKSTimeout();
		throw err;
	});
	if (response.status !== 200) throw new JOSEError("Expected 200 OK from the JSON Web Key Set HTTP response");
	try {
		return await response.json();
	} catch {
		throw new JOSEError("Failed to parse the JSON Web Key Set HTTP response as JSON");
	}
}
function isFreshJwksCache(input, cacheMaxAge) {
	if (typeof input !== "object" || input === null) return false;
	if (!("uat" in input) || typeof input.uat !== "number" || Date.now() - input.uat >= cacheMaxAge) return false;
	if (!("jwks" in input) || !isObject(input.jwks) || !Array.isArray(input.jwks.keys) || !Array.prototype.every.call(input.jwks.keys, isObject)) return false;
	return true;
}
function createRemoteJWKSet(url, options) {
	const set = new RemoteJWKSetImpl(url, options);
	const remoteJWKSet = async (protectedHeader, token) => set.getKey(protectedHeader, token);
	Object.defineProperties(remoteJWKSet, {
		coolingDown: {
			get: () => set.coolingDown(),
			enumerable: true
		},
		fresh: {
			get: () => set.fresh(),
			enumerable: true
		},
		reload: {
			value: () => set.reload(),
			enumerable: true
		},
		reloading: {
			get: () => set.pendingFetch(),
			enumerable: true
		},
		jwks: {
			value: () => set.jwks(),
			enumerable: true
		}
	});
	return remoteJWKSet;
}
var USER_AGENT, customFetch, jwksCache, RemoteJWKSetImpl;
var init_remote = __esmMin((() => {
	init_errors();
	init_local();
	init_type_checks();
	if (typeof navigator === "undefined" || !navigator.userAgent?.startsWith?.("Mozilla/5.0 ")) USER_AGENT = `jose/v6.2.8`;
	customFetch = Symbol();
	jwksCache = Symbol();
	RemoteJWKSetImpl = class {
		#url;
		#timeoutDuration;
		#cooldownDuration;
		#cacheMaxAge;
		#jwksTimestamp;
		#pendingFetch;
		#headers;
		#customFetch;
		#local;
		#cache;
		constructor(url, options) {
			if (!(url instanceof URL)) throw new TypeError("url must be an instance of URL");
			this.#url = new URL(url.href);
			const opts = options ?? {};
			this.#timeoutDuration = typeof opts.timeoutDuration === "number" ? opts.timeoutDuration : 5e3;
			this.#cooldownDuration = typeof opts.cooldownDuration === "number" ? opts.cooldownDuration : 3e4;
			this.#cacheMaxAge = typeof opts.cacheMaxAge === "number" ? opts.cacheMaxAge : 6e5;
			this.#headers = new Headers(opts.headers);
			if (USER_AGENT && !this.#headers.has("User-Agent")) this.#headers.set("User-Agent", USER_AGENT);
			if (!this.#headers.has("accept")) {
				this.#headers.set("accept", "application/json");
				this.#headers.append("accept", "application/jwk-set+json");
			}
			this.#customFetch = opts[customFetch];
			const cache = opts[jwksCache];
			if (cache !== void 0) {
				this.#cache = cache;
				if (isFreshJwksCache(cache, this.#cacheMaxAge)) {
					this.#jwksTimestamp = this.#cache.uat;
					this.#local = createLocalJWKSet(this.#cache.jwks);
				}
			}
		}
		pendingFetch() {
			return !!this.#pendingFetch;
		}
		#validFor(duration) {
			return typeof this.#jwksTimestamp === "number" && Date.now() < this.#jwksTimestamp + duration;
		}
		coolingDown() {
			return this.#validFor(this.#cooldownDuration);
		}
		fresh() {
			return this.#validFor(this.#cacheMaxAge);
		}
		jwks() {
			return this.#local?.jwks();
		}
		async getKey(protectedHeader, token) {
			if (!this.#local || !this.fresh()) await this.reload();
			try {
				return await this.#local(protectedHeader, token);
			} catch (err) {
				if (err instanceof JWKSNoMatchingKey) {
					if (this.coolingDown() === false) {
						await this.reload();
						return this.#local(protectedHeader, token);
					}
				}
				throw err;
			}
		}
		async reload() {
			if (this.#pendingFetch && isCloudflareWorkers()) this.#pendingFetch = void 0;
			this.#pendingFetch ||= fetchJwks(this.#url.href, this.#headers, AbortSignal.timeout(this.#timeoutDuration), this.#customFetch).then((json) => {
				this.#local = createLocalJWKSet(json);
				if (this.#cache) {
					this.#cache.uat = Date.now();
					this.#cache.jwks = json;
				}
				this.#jwksTimestamp = Date.now();
			}).finally(() => {
				this.#pendingFetch = void 0;
			});
			await this.#pendingFetch;
		}
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/jwt/unsecured.js
var UnsecuredJWT;
var init_unsecured = __esmMin((() => {
	init_base64url();
	init_buffer_utils();
	init_helpers();
	init_errors();
	init_jwt_claims_set();
	UnsecuredJWT = class {
		#jwt;
		constructor(payload = {}) {
			this.#jwt = new JWTClaimsBuilder(payload);
		}
		encode() {
			return `${encode(JSON.stringify({ alg: "none" }))}.${encode(this.#jwt.data())}.`;
		}
		setIssuer(issuer) {
			this.#jwt.iss = issuer;
			return this;
		}
		setSubject(subject) {
			this.#jwt.sub = subject;
			return this;
		}
		setAudience(audience) {
			this.#jwt.aud = audience;
			return this;
		}
		setJti(jwtId) {
			this.#jwt.jti = jwtId;
			return this;
		}
		setNotBefore(input) {
			this.#jwt.nbf = input;
			return this;
		}
		setExpirationTime(input) {
			this.#jwt.exp = input;
			return this;
		}
		setIssuedAt(input) {
			this.#jwt.iat = input;
			return this;
		}
		static decode(jwt, options) {
			if (typeof jwt !== "string") throw new JWTInvalid("Unsecured JWT must be a string");
			const { 0: encodedHeader, 1: encodedPayload, 2: signature, length } = jwt.split(".");
			if (length !== 3 || signature !== "") throw new JWTInvalid("Invalid Unsecured JWT");
			let header;
			try {
				header = JSON.parse(strictDecoder.decode(decode(encodedHeader)));
				if (header.alg !== "none") throw new Error();
			} catch {
				throw new JWTInvalid("Invalid Unsecured JWT");
			}
			return {
				payload: validateClaimsSet(header, decodeBase64url(encodedPayload, "payload", JWTInvalid), options),
				header
			};
		}
	};
}));
//#endregion
//#region node_modules/jose/dist/webapi/key/import.js
async function importSPKI(spki, alg, options) {
	if (typeof spki !== "string" || spki.indexOf("-----BEGIN PUBLIC KEY-----") !== 0) throw new TypeError("\"spki\" must be SPKI formatted string");
	return fromSPKI(spki, alg, options);
}
async function importX509(x509, alg, options) {
	if (typeof x509 !== "string" || x509.indexOf("-----BEGIN CERTIFICATE-----") !== 0) throw new TypeError("\"x509\" must be X.509 formatted string");
	return fromX509(x509, alg, options);
}
async function importPKCS8(pkcs8, alg, options) {
	if (typeof pkcs8 !== "string" || pkcs8.indexOf("-----BEGIN PRIVATE KEY-----") !== 0) throw new TypeError("\"pkcs8\" must be PKCS#8 formatted string");
	return fromPKCS8(pkcs8, alg, options);
}
async function importJWK(jwk, alg, options) {
	if (!isObject(jwk)) throw new TypeError("JWK must be an object");
	alg ??= jwk.alg;
	const ext = options?.extractable ?? jwk.ext;
	if (jwk.kty !== "oct" && !alg) throw new TypeError("\"alg\" argument is required when \"jwk.alg\" is not present");
	switch (jwk.kty) {
		case "oct":
			if (typeof jwk.k !== "string" || !jwk.k) throw new TypeError("missing \"k\" (Key Value) Parameter value");
			return decode(jwk.k);
		case "RSA": return jwkToKey(keyAlgorithm(alg), {
			...jwk,
			alg,
			ext
		});
		case "AKP":
			if (typeof jwk.alg !== "string" || !jwk.alg) throw new TypeError("missing \"alg\" (Algorithm) Parameter value");
			if (alg !== void 0 && alg !== jwk.alg) throw new TypeError("JWK alg and alg option value mismatch");
			return jwkToKey(keyAlgorithm(jwk.alg), {
				...jwk,
				ext
			});
		case "EC":
		case "OKP": return jwkToKey(keyAlgorithm(alg), {
			...jwk,
			alg,
			ext
		});
		default: throw new JOSENotSupported("Unsupported \"kty\" (Key Type) Parameter value");
	}
}
var init_import = __esmMin((() => {
	init_base64url();
	init_asn1();
	init_jwk_to_key();
	init_key_algorithm();
	init_errors();
	init_type_checks();
}));
//#endregion
//#region node_modules/jose/dist/webapi/util/decode_protected_header.js
function decodeProtectedHeader(token) {
	let protectedB64u;
	if (typeof token === "string") {
		const parts = token.split(".");
		if (parts.length === 3 || parts.length === 5) [protectedB64u] = parts;
	} else if (typeof token === "object" && token) if ("protected" in token) protectedB64u = token.protected;
	else throw new TypeError("Token does not contain a Protected Header");
	const invalid = "Invalid Token or Protected Header formatting";
	if (typeof protectedB64u !== "string" || !protectedB64u) throw new TypeError(invalid);
	return parseJoseHeader(protectedB64u, TypeError, invalid);
}
var init_decode_protected_header = __esmMin((() => {
	init_helpers();
}));
//#endregion
//#region node_modules/jose/dist/webapi/util/decode_jwt.js
function decodeJwt(jwt) {
	if (typeof jwt !== "string") throw new JWTInvalid("JWTs must use Compact JWS serialization, JWT must be a string");
	const { 1: payload, length } = jwt.split(".");
	if (length === 5) throw new JWTInvalid("Only JWTs using Compact JWS serialization can be decoded");
	if (length !== 3) throw new JWTInvalid("Invalid JWT");
	if (!payload) throw new JWTInvalid("JWTs must contain a payload");
	let decoded;
	try {
		decoded = decode(payload);
	} catch {
		throw new JWTInvalid("Failed to base64url decode the payload");
	}
	let result;
	try {
		result = JSON.parse(strictDecoder.decode(decoded));
	} catch {
		throw new JWTInvalid("Failed to parse the decoded payload as JSON");
	}
	if (!isObject(result)) throw new JWTInvalid("Invalid JWT Claims Set");
	return result;
}
var init_decode_jwt = __esmMin((() => {
	init_base64url();
	init_buffer_utils();
	init_type_checks();
	init_errors();
}));
//#endregion
//#region node_modules/jose/dist/webapi/key/generate_key_pair.js
function getModulusLengthOption(options) {
	const modulusLength = options?.modulusLength ?? 2048;
	if (typeof modulusLength !== "number" || modulusLength < 2048) throw new JOSENotSupported("Invalid or unsupported modulusLength option provided, 2048 bits or larger keys must be used");
	return modulusLength;
}
async function generateKeyPair(alg, options) {
	const entry = keyAlgorithm(alg, algArgument);
	if (entry.secret) unsupportedAlg(algArgument);
	let algorithm;
	if (entry.resolve) {
		const crv = options?.crv ?? "P-256";
		switch (crv) {
			case "P-256":
			case "P-384":
			case "P-521":
				algorithm = {
					name: "ECDH",
					namedCurve: crv
				};
				break;
			case "X25519":
				algorithm = { name: "X25519" };
				break;
			default: throw new JOSENotSupported("Invalid or unsupported crv option provided, supported values are P-256, P-384, P-521, and X25519");
		}
	} else {
		if (entry.crv !== void 0 && options?.crv !== void 0 && options.crv !== entry.crv) throw new JOSENotSupported(`Invalid or unsupported crv option provided, the only supported value for ${alg} is ${entry.crv}`);
		algorithm = entry.kty[0] === "RSA" ? {
			...entry.subtle,
			publicExponent: Uint8Array.of(1, 0, 1),
			modulusLength: getModulusLengthOption(options)
		} : entry.subtle;
	}
	return crypto.subtle.generateKey(algorithm, options?.extractable ?? false, [...entry.usages[1], ...entry.usages[0]]);
}
var init_generate_key_pair = __esmMin((() => {
	init_errors();
	init_key_algorithm();
}));
//#endregion
//#region node_modules/jose/dist/webapi/key/generate_secret.js
async function generateSecret(alg, options) {
	let length;
	let algorithm;
	let keyUsages;
	switch (alg) {
		case "HS256":
		case "HS384":
		case "HS512":
			length = parseInt(alg.slice(-3), 10);
			algorithm = {
				name: "HMAC",
				hash: `SHA-${length}`,
				length
			};
			keyUsages = ["sign", "verify"];
			break;
		case "A128CBC-HS256":
		case "A192CBC-HS384":
		case "A256CBC-HS512":
			length = parseInt(alg.slice(-3), 10);
			return crypto.getRandomValues(new Uint8Array(length >> 3));
		case "A128KW":
		case "A192KW":
		case "A256KW":
			length = parseInt(alg.slice(1, 4), 10);
			algorithm = {
				name: "AES-KW",
				length
			};
			keyUsages = ["wrapKey", "unwrapKey"];
			break;
		case "A128GCMKW":
		case "A192GCMKW":
		case "A256GCMKW":
		case "A128GCM":
		case "A192GCM":
		case "A256GCM":
			length = parseInt(alg.slice(1, 4), 10);
			algorithm = {
				name: "AES-GCM",
				length
			};
			keyUsages = ["encrypt", "decrypt"];
			break;
		default: unsupportedAlg(algArgument);
	}
	return crypto.subtle.generateKey(algorithm, options?.extractable ?? false, keyUsages);
}
var init_generate_secret = __esmMin((() => {
	init_key_algorithm();
}));
//#endregion
//#region node_modules/jose/dist/webapi/index.js
var webapi_exports = /* @__PURE__ */ __exportAll({
	CompactEncrypt: () => CompactEncrypt,
	CompactSign: () => CompactSign,
	EmbeddedJWK: () => EmbeddedJWK,
	EncryptJWT: () => EncryptJWT,
	FlattenedEncrypt: () => FlattenedEncrypt,
	FlattenedSign: () => FlattenedSign,
	GeneralEncrypt: () => GeneralEncrypt,
	GeneralSign: () => GeneralSign,
	SignJWT: () => SignJWT,
	UnsecuredJWT: () => UnsecuredJWT,
	base64url: () => base64url_exports,
	calculateJwkThumbprint: () => calculateJwkThumbprint,
	calculateJwkThumbprintUri: () => calculateJwkThumbprintUri,
	compactDecrypt: () => compactDecrypt,
	compactVerify: () => compactVerify,
	createLocalJWKSet: () => createLocalJWKSet,
	createRemoteJWKSet: () => createRemoteJWKSet,
	cryptoRuntime: () => cryptoRuntime,
	customFetch: () => customFetch,
	decodeJwt: () => decodeJwt,
	decodeProtectedHeader: () => decodeProtectedHeader,
	errors: () => errors_exports,
	exportJWK: () => exportJWK,
	exportPKCS8: () => exportPKCS8,
	exportSPKI: () => exportSPKI,
	flattenedDecrypt: () => flattenedDecrypt,
	flattenedVerify: () => flattenedVerify,
	generalDecrypt: () => generalDecrypt,
	generalVerify: () => generalVerify,
	generateKeyPair: () => generateKeyPair,
	generateSecret: () => generateSecret,
	importJWK: () => importJWK,
	importPKCS8: () => importPKCS8,
	importSPKI: () => importSPKI,
	importX509: () => importX509,
	jwksCache: () => jwksCache,
	jwtDecrypt: () => jwtDecrypt,
	jwtVerify: () => jwtVerify
});
var cryptoRuntime;
var init_webapi = __esmMin((() => {
	init_decrypt$3();
	init_decrypt$2();
	init_decrypt$1();
	init_encrypt$2();
	init_verify$3();
	init_verify$2();
	init_verify$1();
	init_verify();
	init_decrypt();
	init_encrypt$1();
	init_encrypt$3();
	init_sign$2();
	init_sign$3();
	init_sign$1();
	init_sign();
	init_encrypt();
	init_thumbprint();
	init_embedded();
	init_local();
	init_remote();
	init_unsecured();
	init_export();
	init_import();
	init_decode_protected_header();
	init_decode_jwt();
	init_errors();
	init_generate_key_pair();
	init_generate_secret();
	init_base64url();
	cryptoRuntime = "WebCryptoAPI";
}));
//#endregion
//#region node_modules/jwks-rsa/src/errors/JwksError.js
var require_JwksError = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function JwksError(message) {
		Error.call(this, message);
		Error.captureStackTrace(this, this.constructor);
		this.name = "JwksError";
		this.message = message;
	}
	JwksError.prototype = Object.create(Error.prototype);
	JwksError.prototype.constructor = JwksError;
	module.exports = JwksError;
}));
//#endregion
//#region node_modules/jwks-rsa/src/utils.js
var require_utils$1 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var jose = (init_webapi(), __toCommonJS(webapi_exports));
	var JwksError = require_JwksError();
	function resolveAlg(jwk) {
		if (jwk.alg) return jwk.alg;
		if (jwk.kty === "RSA") return "RS256";
		if (jwk.kty === "EC") switch (jwk.crv) {
			case "P-256": return "ES256";
			case "P-384": return "ES384";
			case "P-521": return "ES512";
		}
		if (jwk.kty === "OKP") switch (jwk.crv) {
			case "Ed25519":
			case "Ed448": return "EdDSA";
		}
		throw new JwksError("Unsupported JWK");
	}
	async function retrieveSigningKeys(jwks) {
		const results = [];
		jwks = jwks.filter(({ use }) => use === "sig" || use === void 0).filter(({ kty }) => kty === "RSA" || kty === "EC" || kty === "OKP");
		for (const jwk of jwks) try {
			const key = await jose.importJWK({
				...jwk,
				ext: true
			}, resolveAlg(jwk));
			if (key.type !== "public") continue;
			let getSpki;
			switch (key[Symbol.toStringTag]) {
				case "CryptoKey": {
					const spki = await jose.exportSPKI(key);
					getSpki = () => spki;
					break;
				}
				default: getSpki = () => key.export({
					format: "pem",
					type: "spki"
				});
			}
			results.push({
				get publicKey() {
					return getSpki();
				},
				get rsaPublicKey() {
					return getSpki();
				},
				getPublicKey() {
					return getSpki();
				},
				...typeof jwk.kid === "string" && jwk.kid ? { kid: jwk.kid } : void 0,
				...typeof jwk.alg === "string" && jwk.alg ? { alg: jwk.alg } : void 0
			});
		} catch (err) {
			continue;
		}
		return results;
	}
	module.exports = { retrieveSigningKeys };
}));
//#endregion
//#region node_modules/jwks-rsa/src/errors/ArgumentError.js
var require_ArgumentError = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function ArgumentError(message) {
		Error.call(this, message);
		Error.captureStackTrace(this, this.constructor);
		this.name = "ArgumentError";
		this.message = message;
	}
	ArgumentError.prototype = Object.create(Error.prototype);
	ArgumentError.prototype.constructor = ArgumentError;
	module.exports = ArgumentError;
}));
//#endregion
//#region node_modules/jwks-rsa/src/wrappers/request.js
var require_request = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var http = __require("http");
	var https = __require("https");
	var ArgumentError = require_ArgumentError();
	module.exports.default = (options) => {
		if (options.fetcher) return options.fetcher(options.uri);
		return new Promise((resolve, reject) => {
			let url;
			try {
				url = new URL(options.uri);
			} catch (err) {
				throw new ArgumentError("Invalid JWKS URI: The provided URI is not a valid URL.");
			}
			const { hostname, port, protocol, pathname, search } = url;
			const requestOptions = {
				hostname,
				path: pathname + search,
				port,
				method: "GET",
				...options.headers && { headers: { ...options.headers } },
				...options.timeout && { timeout: options.timeout },
				...options.agent && { agent: options.agent }
			};
			const httpRequest = (protocol === "https:" ? https : http).request(requestOptions, (res) => {
				let rawData = "";
				res.setEncoding("utf8");
				res.on("data", (chunk) => {
					rawData += chunk;
				});
				res.on("end", () => {
					if (res.statusCode < 200 || res.statusCode >= 300) reject({ errorMsg: res.body && (res.body.message || res.body) || res.statusMessage || `Http Error ${res.statusCode}` });
					else try {
						resolve(rawData && JSON.parse(rawData));
					} catch (error) {
						reject(error);
					}
				});
			});
			httpRequest.on("timeout", () => httpRequest.destroy()).on("error", (e) => reject(e)).end();
		});
	};
}));
//#endregion
//#region node_modules/lru-cache/dist/commonjs/node/index.min.js
var require_index_min = /* @__PURE__ */ __commonJSMin(((exports) => {
	var j = (u, t) => () => (t || u((t = { exports: {} }).exports, t), t.exports);
	var I = j((O) => {
		"use strict";
		Object.defineProperty(O, "__esModule", { value: !0 });
		O.tracing = O.metrics = void 0;
		var U = __require("node:diagnostics_channel");
		O.metrics = (0, U.channel)("lru-cache:metrics");
		O.tracing = (0, U.tracingChannel)("lru-cache");
	});
	var P = j((R) => {
		"use strict";
		Object.defineProperty(R, "__esModule", { value: !0 });
		R.defaultPerf = void 0;
		R.defaultPerf = typeof performance == "object" && performance && typeof performance.now == "function" ? performance : Date;
	});
	Object.defineProperty(exports, "__esModule", { value: !0 });
	exports.LRUCache = void 0;
	var g = I();
	var N = P();
	var C = () => g.metrics.hasSubscribers || g.tracing.hasSubscribers;
	var k = /* @__PURE__ */ new Set();
	var G = typeof process == "object" && process ? process : {};
	var V = (u, t, e, i) => {
		typeof G.emitWarning == "function" ? G.emitWarning(u, t, e, i) : console.error(`[${e}] ${t}: ${u}`);
	};
	var q = (u) => !k.has(u);
	var T = (u) => !!u && u === Math.floor(u) && u > 0 && isFinite(u);
	var H = (u) => T(u) ? u <= Math.pow(2, 8) ? Uint8Array : u <= Math.pow(2, 16) ? Uint16Array : u <= Math.pow(2, 32) ? Uint32Array : u <= Number.MAX_SAFE_INTEGER ? W : null : null;
	var W = class extends Array {
		constructor(t) {
			super(t), this.fill(0);
		}
	};
	var L = class u {
		heap;
		length;
		static #o = !1;
		static create(t) {
			let e = H(t);
			if (!e) return [];
			u.#o = !0;
			let i = new u(t, e);
			return u.#o = !1, i;
		}
		constructor(t, e) {
			if (!u.#o) throw new TypeError("instantiate Stack using Stack.create(n)");
			this.heap = new e(t), this.length = 0;
		}
		push(t) {
			this.heap[this.length++] = t;
		}
		pop() {
			return this.heap[--this.length];
		}
	};
	exports.LRUCache = class u {
		#o;
		#c;
		#m;
		#W;
		#S;
		#x;
		#j;
		#w;
		get perf() {
			return this.#w;
		}
		ttl;
		ttlResolution;
		ttlAutopurge;
		updateAgeOnGet;
		updateAgeOnHas;
		allowStale;
		noDisposeOnSet;
		noUpdateTTL;
		maxEntrySize;
		sizeCalculation;
		noDeleteOnFetchRejection;
		noDeleteOnStaleGet;
		allowStaleOnFetchAbort;
		allowStaleOnFetchRejection;
		ignoreFetchAbort;
		backgroundFetchSize;
		#n;
		#b;
		#s;
		#i;
		#t;
		#l;
		#u;
		#a;
		#h;
		#_;
		#r;
		#y;
		#F;
		#d;
		#g;
		#T;
		#U;
		#f;
		#R;
		static unsafeExposeInternals(t) {
			return {
				starts: t.#F,
				ttls: t.#d,
				autopurgeTimers: t.#g,
				sizes: t.#y,
				keyMap: t.#s,
				keyList: t.#i,
				valList: t.#t,
				next: t.#l,
				prev: t.#u,
				get head() {
					return t.#a;
				},
				get tail() {
					return t.#h;
				},
				free: t.#_,
				isBackgroundFetch: (e) => t.#e(e),
				backgroundFetch: (e, i, s, n) => t.#G(e, i, s, n),
				moveToTail: (e) => t.#M(e),
				indexes: (e) => t.#A(e),
				rindexes: (e) => t.#z(e),
				isStale: (e) => t.#p(e)
			};
		}
		get max() {
			return this.#o;
		}
		get maxSize() {
			return this.#c;
		}
		get calculatedSize() {
			return this.#b;
		}
		get size() {
			return this.#n;
		}
		get fetchMethod() {
			return this.#x;
		}
		get memoMethod() {
			return this.#j;
		}
		get dispose() {
			return this.#m;
		}
		get onInsert() {
			return this.#W;
		}
		get disposeAfter() {
			return this.#S;
		}
		constructor(t) {
			let { max: e = 0, ttl: i, ttlResolution: s = 1, ttlAutopurge: n, updateAgeOnGet: o, updateAgeOnHas: l, allowStale: h, dispose: r, onInsert: c, disposeAfter: w, noDisposeOnSet: y, noUpdateTTL: d, maxSize: p = 0, maxEntrySize: f = 0, sizeCalculation: _, fetchMethod: a, memoMethod: S, noDeleteOnFetchRejection: F, noDeleteOnStaleGet: b, allowStaleOnFetchRejection: m, allowStaleOnFetchAbort: A, ignoreFetchAbort: z, backgroundFetchSize: x = 1, perf: v } = t;
			if (this.backgroundFetchSize = x, v !== void 0 && typeof v?.now != "function") throw new TypeError("perf option must have a now() method if specified");
			if (this.#w = v ?? N.defaultPerf, e !== 0 && !T(e)) throw new TypeError("max option must be a nonnegative integer");
			let E = e ? H(e) : Array;
			if (!E) throw new Error("invalid max value: " + e);
			if (this.#o = e, this.#c = p, this.maxEntrySize = f || this.#c, this.sizeCalculation = _, this.sizeCalculation) {
				if (!this.#c && !this.maxEntrySize) throw new TypeError("cannot set sizeCalculation without setting maxSize or maxEntrySize");
				if (typeof this.sizeCalculation != "function") throw new TypeError("sizeCalculation set to non-function");
			}
			if (S !== void 0 && typeof S != "function") throw new TypeError("memoMethod must be a function if defined");
			if (this.#j = S, a !== void 0 && typeof a != "function") throw new TypeError("fetchMethod must be a function if specified");
			if (this.#x = a, this.#U = !!a, this.#s = /* @__PURE__ */ new Map(), this.#i = Array.from({ length: e }).fill(void 0), this.#t = Array.from({ length: e }).fill(void 0), this.#l = new E(e), this.#u = new E(e), this.#a = 0, this.#h = 0, this.#_ = L.create(e), this.#n = 0, this.#b = 0, typeof r == "function" && (this.#m = r), typeof c == "function" && (this.#W = c), typeof w == "function" ? (this.#S = w, this.#r = []) : (this.#S = void 0, this.#r = void 0), this.#T = !!this.#m, this.#R = !!this.#W, this.#f = !!this.#S, this.noDisposeOnSet = !!y, this.noUpdateTTL = !!d, this.noDeleteOnFetchRejection = !!F, this.allowStaleOnFetchRejection = !!m, this.allowStaleOnFetchAbort = !!A, this.ignoreFetchAbort = !!z, this.maxEntrySize !== 0) {
				if (this.#c !== 0 && !T(this.#c)) throw new TypeError("maxSize must be a positive integer if specified");
				if (!T(this.maxEntrySize)) throw new TypeError("maxEntrySize must be a positive integer if specified");
				this.#X();
			}
			if (this.allowStale = !!h, this.noDeleteOnStaleGet = !!b, this.updateAgeOnGet = !!o, this.updateAgeOnHas = !!l, this.ttlResolution = T(s) || s === 0 ? s : 1, this.ttlAutopurge = !!n, this.ttl = i || 0, this.ttl) {
				if (!T(this.ttl)) throw new TypeError("ttl must be a positive integer if specified");
				this.#k();
			}
			if (this.#o === 0 && this.ttl === 0 && this.#c === 0) throw new TypeError("At least one of max, maxSize, or ttl is required");
			if (!this.ttlAutopurge && !this.#o && !this.#c) {
				let D = "LRU_CACHE_UNBOUNDED";
				q(D) && (k.add(D), V("TTL caching without ttlAutopurge, max, or maxSize can result in unbounded memory consumption.", "UnboundedCacheWarning", D, u));
			}
		}
		getRemainingTTL(t) {
			return this.#s.has(t) ? Infinity : 0;
		}
		#k() {
			let t = new W(this.#o), e = new W(this.#o);
			this.#d = t, this.#F = e;
			let i = this.ttlAutopurge ? Array.from({ length: this.#o }) : void 0;
			this.#g = i, this.#H = (h, r, c = this.#w.now()) => {
				e[h] = r !== 0 ? c : 0, t[h] = r, s(h, r);
			}, this.#D = (h) => {
				e[h] = t[h] !== 0 ? this.#w.now() : 0, s(h, t[h]);
			};
			let s = this.ttlAutopurge ? (h, r) => {
				if (i?.[h] && (clearTimeout(i[h]), i[h] = void 0), r && r !== 0 && i) {
					let c = setTimeout(() => {
						this.#p(h) ? (this.#v(this.#i[h], "expire"), i[h] = void 0) : s(h, l(h));
					}, r + 1);
					c.unref && c.unref(), i[h] = c;
				}
			} : () => {};
			this.#E = (h, r) => {
				if (t[r]) {
					let c = t[r], w = e[r];
					if (!c || !w) return;
					h.ttl = c, h.start = w, h.now = n || o();
					h.remainingTTL = c - (h.now - w);
				}
			};
			let n = 0, o = () => {
				let h = this.#w.now();
				if (this.ttlResolution > 0) {
					n = h;
					let r = setTimeout(() => n = 0, this.ttlResolution);
					r.unref && r.unref();
				}
				return h;
			};
			this.getRemainingTTL = (h) => {
				let r = this.#s.get(h);
				return r === void 0 ? 0 : l(r);
			};
			let l = (h) => {
				let r = t[h], c = e[h];
				if (!r || !c) return Infinity;
				return r - ((n || o()) - c);
			};
			this.#p = (h) => {
				let r = e[h], c = t[h];
				return !!c && !!r && (n || o()) - r > c;
			};
		}
		#D = () => {};
		#E = () => {};
		#H = () => {};
		#p = () => !1;
		#X() {
			let t = new W(this.#o);
			this.#b = 0, this.#y = t, this.#C = (e) => {
				this.#b -= t[e], t[e] = 0;
			}, this.#N = (e, i, s, n) => {
				if (!T(s)) {
					if (this.#e(i)) return this.backgroundFetchSize;
					if (n) {
						if (typeof n != "function") throw new TypeError("sizeCalculation must be a function");
						if (s = n(i, e), !T(s)) throw new TypeError("sizeCalculation return invalid (expect positive integer)");
					} else throw new TypeError("invalid size value (must be positive integer). When maxSize or maxEntrySize is used, sizeCalculation or size must be set.");
				}
				return s;
			}, this.#I = (e, i, s) => {
				if (t[e] = i, this.#c) {
					let n = this.#c - t[e];
					for (; this.#b > n;) this.#P(!0);
				}
				this.#b += t[e], s && (s.entrySize = i, s.totalCalculatedSize = this.#b);
			};
		}
		#C = (t) => {};
		#I = (t, e, i) => {};
		#N = (t, e, i, s) => {
			if (i || s) throw new TypeError("cannot set size without setting maxSize or maxEntrySize on cache");
			return 0;
		};
		*#A({ allowStale: t = this.allowStale } = {}) {
			if (this.#n) for (let e = this.#h; this.#V(e) && ((t || !this.#p(e)) && (yield e), e !== this.#a);) e = this.#u[e];
		}
		*#z({ allowStale: t = this.allowStale } = {}) {
			if (this.#n) for (let e = this.#a; this.#V(e) && ((t || !this.#p(e)) && (yield e), e !== this.#h);) e = this.#l[e];
		}
		#V(t) {
			return t !== void 0 && this.#s.get(this.#i[t]) === t;
		}
		*entries() {
			for (let t of this.#A()) this.#t[t] !== void 0 && this.#i[t] !== void 0 && !this.#e(this.#t[t]) && (yield [this.#i[t], this.#t[t]]);
		}
		*rentries() {
			for (let t of this.#z()) this.#t[t] !== void 0 && this.#i[t] !== void 0 && !this.#e(this.#t[t]) && (yield [this.#i[t], this.#t[t]]);
		}
		*keys() {
			for (let t of this.#A()) {
				let e = this.#i[t];
				e !== void 0 && !this.#e(this.#t[t]) && (yield e);
			}
		}
		*rkeys() {
			for (let t of this.#z()) {
				let e = this.#i[t];
				e !== void 0 && !this.#e(this.#t[t]) && (yield e);
			}
		}
		*values() {
			for (let t of this.#A()) this.#t[t] !== void 0 && !this.#e(this.#t[t]) && (yield this.#t[t]);
		}
		*rvalues() {
			for (let t of this.#z()) this.#t[t] !== void 0 && !this.#e(this.#t[t]) && (yield this.#t[t]);
		}
		[Symbol.iterator]() {
			return this.entries();
		}
		[Symbol.toStringTag] = "LRUCache";
		find(t, e = {}) {
			for (let i of this.#A()) {
				let s = this.#t[i], n = this.#e(s) ? s.__staleWhileFetching : s;
				if (n !== void 0 && t(n, this.#i[i], this)) return this.#L(this.#i[i], e);
			}
		}
		forEach(t, e = this) {
			for (let i of this.#A()) {
				let s = this.#t[i], n = this.#e(s) ? s.__staleWhileFetching : s;
				n !== void 0 && t.call(e, n, this.#i[i], this);
			}
		}
		rforEach(t, e = this) {
			for (let i of this.#z()) {
				let s = this.#t[i], n = this.#e(s) ? s.__staleWhileFetching : s;
				n !== void 0 && t.call(e, n, this.#i[i], this);
			}
		}
		purgeStale() {
			let t = !1;
			for (let e of this.#z({ allowStale: !0 })) this.#p(e) && (this.#v(this.#i[e], "expire"), t = !0);
			return t;
		}
		info(t) {
			let e = this.#s.get(t);
			if (e === void 0) return;
			let i = this.#t[e], s = this.#e(i) ? i.__staleWhileFetching : i;
			if (s === void 0) return;
			let n = { value: s };
			if (this.#d && this.#F) {
				let o = this.#d[e], l = this.#F[e];
				if (o && l) n.ttl = o - (this.#w.now() - l), n.start = Date.now();
			}
			return this.#y && (n.size = this.#y[e]), n;
		}
		dump() {
			let t = [];
			for (let e of this.#A({ allowStale: !0 })) {
				let i = this.#i[e], s = this.#t[e], n = this.#e(s) ? s.__staleWhileFetching : s;
				if (n === void 0 || i === void 0) continue;
				let o = { value: n };
				if (this.#d && this.#F) {
					o.ttl = this.#d[e];
					let l = this.#w.now() - this.#F[e];
					o.start = Math.floor(Date.now() - l);
				}
				this.#y && (o.size = this.#y[e]), t.unshift([i, o]);
			}
			return t;
		}
		load(t) {
			this.clear();
			for (let [e, i] of t) {
				if (i.start) {
					let s = Date.now() - i.start;
					i.start = this.#w.now() - s;
				}
				this.#O(e, i.value, i);
			}
		}
		set(t, e, i = {}) {
			let { status: s = g.metrics.hasSubscribers ? {} : void 0 } = i;
			i.status = s, s && (s.op = "set", s.key = t, e !== void 0 && (s.value = e), s.cache = this);
			let n = this.#O(t, e, i);
			return s && g.metrics.hasSubscribers && g.metrics.publish(s), n;
		}
		#O(t, e, i, s) {
			let { ttl: n = this.ttl, start: o, noDisposeOnSet: l = this.noDisposeOnSet, sizeCalculation: h = this.sizeCalculation, status: r } = i, c = this.#e(e);
			if (e === void 0) return r && (r.set = "deleted"), this.delete(t), this;
			let { noUpdateTTL: w = this.noUpdateTTL } = i;
			r && !c && (r.value = e);
			let y = this.#N(t, e, i.size || 0, h, r);
			if (this.maxEntrySize && y > this.maxEntrySize) return this.#v(t, "set"), r && (r.set = "miss", r.maxEntrySizeExceeded = !0), this;
			let d = this.#n === 0 ? void 0 : this.#s.get(t);
			if (d === void 0) d = this.#n === 0 ? this.#h : this.#_.length !== 0 ? this.#_.pop() : this.#n === this.#o ? this.#P(!1) : this.#n, this.#i[d] = t, this.#t[d] = e, this.#s.set(t, d), this.#l[this.#h] = d, this.#u[d] = this.#h, this.#h = d, this.#n++, this.#I(d, y, r), r && (r.set = "add"), w = !1, this.#R && !c && this.#W?.(e, t, "add");
			else {
				this.#M(d);
				let p = this.#t[d];
				if (e !== p) {
					if (!l) if (this.#e(p)) {
						p !== s && p.__abortController.abort(/* @__PURE__ */ new Error("replaced"));
						let { __staleWhileFetching: f } = p;
						f !== void 0 && f !== e && (this.#T && this.#m?.(f, t, "set"), this.#f && this.#r?.push([
							f,
							t,
							"set"
						]));
					} else this.#T && this.#m?.(p, t, "set"), this.#f && this.#r?.push([
						p,
						t,
						"set"
					]);
					if (this.#C(d), this.#I(d, y, r), this.#t[d] = e, !c) {
						let f = p && this.#e(p) ? p.__staleWhileFetching : p, _ = f === void 0 ? "add" : e !== f ? "replace" : "update";
						r && (r.set = _, f !== void 0 && (r.oldValue = f)), this.#R && this.onInsert?.(e, t, _);
					}
				} else c || (r && (r.set = "update"), this.#R && this.onInsert?.(e, t, "update"));
			}
			if (n !== 0 && !this.#d && this.#k(), this.#d && (w || this.#H(d, n, o), r && this.#E(r, d)), !l && this.#f && this.#r) {
				let p = this.#r, f;
				for (; f = p?.shift();) this.#S?.(...f);
			}
			return this;
		}
		pop() {
			try {
				for (; this.#n;) {
					let t = this.#t[this.#a];
					if (this.#P(!0), this.#e(t)) {
						if (t.__staleWhileFetching) return t.__staleWhileFetching;
					} else if (t !== void 0) return t;
				}
			} finally {
				if (this.#f && this.#r) {
					let t = this.#r, e;
					for (; e = t?.shift();) this.#S?.(...e);
				}
			}
		}
		#P(t) {
			let e = this.#a, i = this.#i[e], s = this.#t[e], n = this.#e(s);
			n && s.__abortController.abort(/* @__PURE__ */ new Error("evicted"));
			let o = n ? s.__staleWhileFetching : s;
			return (this.#T || this.#f) && o !== void 0 && (this.#T && this.#m?.(o, i, "evict"), this.#f && this.#r?.push([
				o,
				i,
				"evict"
			])), this.#C(e), this.#g?.[e] && (clearTimeout(this.#g[e]), this.#g[e] = void 0), t && (this.#i[e] = void 0, this.#t[e] = void 0, this.#_.push(e)), this.#n === 1 ? (this.#a = this.#h = 0, this.#_.length = 0) : this.#a = this.#l[e], this.#s.delete(i), this.#n--, e;
		}
		has(t, e = {}) {
			let { status: i = g.metrics.hasSubscribers ? {} : void 0 } = e;
			e.status = i, i && (i.op = "has", i.key = t, i.cache = this);
			let s = this.#Y(t, e);
			return g.metrics.hasSubscribers && g.metrics.publish(i), s;
		}
		#Y(t, e = {}) {
			let { updateAgeOnHas: i = this.updateAgeOnHas, status: s } = e, n = this.#s.get(t);
			if (n !== void 0) {
				let o = this.#t[n];
				if (this.#e(o) && o.__staleWhileFetching === void 0) return !1;
				if (this.#p(n)) s && (s.has = "stale", this.#E(s, n));
				else return i && this.#D(n), s && (s.has = "hit", this.#E(s, n)), !0;
			} else s && (s.has = "miss");
			return !1;
		}
		peek(t, e = {}) {
			let { status: i = C() ? {} : void 0 } = e;
			i && (i.op = "peek", i.key = t, i.cache = this), e.status = i;
			let s = this.#J(t, e);
			return g.metrics.hasSubscribers && g.metrics.publish(i), s;
		}
		#J(t, e) {
			let { status: i, allowStale: s = this.allowStale } = e, n = this.#s.get(t);
			if (n === void 0 || !s && this.#p(n)) {
				i && (i.peek = n === void 0 ? "miss" : "stale");
				return;
			}
			let o = this.#t[n], l = this.#e(o) ? o.__staleWhileFetching : o;
			return i && (l !== void 0 ? (i.peek = "hit", i.value = l) : i.peek = "miss"), l;
		}
		#G(t, e, i, s) {
			let n = e === void 0 ? void 0 : this.#t[e];
			if (this.#e(n)) return n;
			let o = new AbortController(), { signal: l } = i;
			l?.addEventListener("abort", () => o.abort(l.reason), { signal: o.signal });
			let h = {
				signal: o.signal,
				options: i,
				context: s
			}, r = (f, _ = !1) => {
				let { aborted: a } = o.signal, S = i.ignoreFetchAbort && f !== void 0, F = i.ignoreFetchAbort || !!(i.allowStaleOnFetchAbort && f !== void 0);
				if (i.status && (a && !_ ? (i.status.fetchAborted = !0, i.status.fetchError = o.signal.reason, S && (i.status.fetchAbortIgnored = !0)) : i.status.fetchResolved = !0), a && !S && !_) return w(o.signal.reason, F);
				let b = d, m = this.#t[e];
				return (m === d || m === void 0 && S && _) && (f === void 0 ? b.__staleWhileFetching !== void 0 ? this.#t[e] = b.__staleWhileFetching : this.#v(t, "fetch") : (i.status && (i.status.fetchUpdated = !0), this.#O(t, f, h.options, b))), f;
			}, c = (f) => (i.status && (i.status.fetchRejected = !0, i.status.fetchError = f), w(f, !1)), w = (f, _) => {
				let { aborted: a } = o.signal, S = a && i.allowStaleOnFetchAbort, F = S || i.allowStaleOnFetchRejection, b = F || i.noDeleteOnFetchRejection, m = d;
				if (this.#t[e] === d && (!b || !_ && m.__staleWhileFetching === void 0 ? this.#v(t, "fetch") : S || (this.#t[e] = m.__staleWhileFetching)), F) return i.status && m.__staleWhileFetching !== void 0 && (i.status.returnedStale = !0), m.__staleWhileFetching;
				if (m.__returned === m) throw f;
			}, y = (f, _) => {
				let a = this.#x?.(t, n, h);
				o.signal.addEventListener("abort", () => {
					(!i.ignoreFetchAbort || i.allowStaleOnFetchAbort) && (f(void 0), i.allowStaleOnFetchAbort && (f = (S) => r(S, !0)));
				}), a && a instanceof Promise ? a.then((S) => f(S === void 0 ? void 0 : S), _) : a !== void 0 && f(a);
			};
			i.status && (i.status.fetchDispatched = !0);
			let d = new Promise(y).then(r, c), p = Object.assign(d, {
				__abortController: o,
				__staleWhileFetching: n,
				__returned: void 0
			});
			return e === void 0 ? (this.#O(t, p, {
				...h.options,
				status: void 0
			}), e = this.#s.get(t)) : this.#t[e] = p, p;
		}
		#e(t) {
			if (!this.#U) return !1;
			let e = t;
			return !!e && e instanceof Promise && e.hasOwnProperty("__staleWhileFetching") && e.__abortController instanceof AbortController;
		}
		fetch(t, e = {}) {
			let i = g.tracing.hasSubscribers, { status: s = C() ? {} : void 0 } = e;
			e.status = s, s && e.context && (s.context = e.context);
			let n = this.#q(t, e);
			return s && i && (s.trace = !0, g.tracing.tracePromise(() => n, s).catch(() => {})), n;
		}
		async #q(t, e = {}) {
			let { allowStale: i = this.allowStale, updateAgeOnGet: s = this.updateAgeOnGet, noDeleteOnStaleGet: n = this.noDeleteOnStaleGet, ttl: o = this.ttl, noDisposeOnSet: l = this.noDisposeOnSet, size: h = 0, sizeCalculation: r = this.sizeCalculation, noUpdateTTL: c = this.noUpdateTTL, noDeleteOnFetchRejection: w = this.noDeleteOnFetchRejection, allowStaleOnFetchRejection: y = this.allowStaleOnFetchRejection, ignoreFetchAbort: d = this.ignoreFetchAbort, allowStaleOnFetchAbort: p = this.allowStaleOnFetchAbort, context: f, forceRefresh: _ = !1, status: a, signal: S } = e;
			if (a && (a.op = "fetch", a.key = t, _ && (a.forceRefresh = !0), a.cache = this), !this.#U) return a && (a.fetch = "get"), this.#L(t, {
				allowStale: i,
				updateAgeOnGet: s,
				noDeleteOnStaleGet: n,
				status: a
			});
			let F = {
				allowStale: i,
				updateAgeOnGet: s,
				noDeleteOnStaleGet: n,
				ttl: o,
				noDisposeOnSet: l,
				size: h,
				sizeCalculation: r,
				noUpdateTTL: c,
				noDeleteOnFetchRejection: w,
				allowStaleOnFetchRejection: y,
				allowStaleOnFetchAbort: p,
				ignoreFetchAbort: d,
				status: a,
				signal: S
			}, b = this.#s.get(t);
			if (b === void 0) {
				a && (a.fetch = "miss");
				let m = this.#G(t, b, F, f);
				return m.__returned = m;
			} else {
				let m = this.#t[b];
				if (this.#e(m)) {
					let E = i && m.__staleWhileFetching !== void 0;
					return a && (a.fetch = "inflight", E && (a.returnedStale = !0)), E ? m.__staleWhileFetching : m.__returned = m;
				}
				let A = this.#p(b);
				if (!_ && !A) return a && (a.fetch = "hit"), this.#M(b), s && this.#D(b), a && this.#E(a, b), m;
				let z = this.#G(t, b, F, f), v = z.__staleWhileFetching !== void 0 && i;
				return a && (a.fetch = A ? "stale" : "refresh", v && A && (a.returnedStale = !0)), v ? z.__staleWhileFetching : z.__returned = z;
			}
		}
		forceFetch(t, e = {}) {
			let i = g.tracing.hasSubscribers, { status: s = C() ? {} : void 0 } = e;
			e.status = s, s && e.context && (s.context = e.context);
			let n = this.#K(t, e);
			return s && i && (s.trace = !0, g.tracing.tracePromise(() => n, s).catch(() => {})), n;
		}
		async #K(t, e = {}) {
			let i = await this.#q(t, e);
			if (i === void 0) throw new Error("fetch() returned undefined");
			return i;
		}
		memo(t, e = {}) {
			let { status: i = g.metrics.hasSubscribers ? {} : void 0 } = e;
			e.status = i, i && (i.op = "memo", i.key = t, e.context && (i.context = e.context), i.cache = this);
			let s = this.#Q(t, e);
			return i && (i.value = s), g.metrics.hasSubscribers && g.metrics.publish(i), s;
		}
		#Q(t, e = {}) {
			let i = this.#j;
			if (!i) throw new Error("no memoMethod provided to constructor");
			let { context: s, status: n, forceRefresh: o, ...l } = e;
			n && o && (n.forceRefresh = !0);
			let h = this.#L(t, l), r = o || h === void 0;
			if (n && (n.memo = r ? "miss" : "hit", r || (n.value = h)), !r) return h;
			let c = i(t, h, {
				options: l,
				context: s
			});
			return n && (n.value = c), this.#O(t, c, l), c;
		}
		get(t, e = {}) {
			let { status: i = g.metrics.hasSubscribers ? {} : void 0 } = e;
			e.status = i, i && (i.op = "get", i.key = t, i.cache = this);
			let s = this.#L(t, e);
			return i && (s !== void 0 && (i.value = s), g.metrics.hasSubscribers && g.metrics.publish(i)), s;
		}
		#L(t, e = {}) {
			let { allowStale: i = this.allowStale, updateAgeOnGet: s = this.updateAgeOnGet, noDeleteOnStaleGet: n = this.noDeleteOnStaleGet, status: o } = e, l = this.#s.get(t);
			if (l === void 0) {
				o && (o.get = "miss");
				return;
			}
			let h = this.#t[l], r = this.#e(h);
			return o && this.#E(o, l), this.#p(l) ? r ? (o && (o.get = "stale-fetching"), i && h.__staleWhileFetching !== void 0 ? (o && (o.returnedStale = !0), h.__staleWhileFetching) : void 0) : (n || this.#v(t, "expire"), o && (o.get = "stale"), i ? (o && (o.returnedStale = !0), h) : void 0) : (o && (o.get = r ? "fetching" : "hit"), this.#M(l), s && this.#D(l), r ? h.__staleWhileFetching : h);
		}
		#B(t, e) {
			this.#u[e] = t, this.#l[t] = e;
		}
		#M(t) {
			t !== this.#h && (t === this.#a ? this.#a = this.#l[t] : this.#B(this.#u[t], this.#l[t]), this.#B(this.#h, t), this.#h = t);
		}
		delete(t) {
			return this.#v(t, "delete");
		}
		#v(t, e) {
			g.metrics.hasSubscribers && g.metrics.publish({
				op: "delete",
				delete: e,
				key: t,
				cache: this
			});
			let i = !1;
			if (this.#n !== 0) {
				let s = this.#s.get(t);
				if (s !== void 0) if (this.#g?.[s] && (clearTimeout(this.#g[s]), this.#g[s] = void 0), i = !0, this.#n === 1) this.#$(e);
				else {
					this.#C(s);
					let n = this.#t[s];
					if (this.#e(n) ? n.__abortController.abort(/* @__PURE__ */ new Error("deleted")) : (this.#T || this.#f) && (this.#T && this.#m?.(n, t, e), this.#f && this.#r?.push([
						n,
						t,
						e
					])), this.#s.delete(t), this.#i[s] = void 0, this.#t[s] = void 0, s === this.#h) this.#h = this.#u[s];
					else if (s === this.#a) this.#a = this.#l[s];
					else {
						let o = this.#u[s];
						this.#l[o] = this.#l[s];
						let l = this.#l[s];
						this.#u[l] = this.#u[s];
					}
					this.#n--, this.#_.push(s);
				}
			}
			if (this.#f && this.#r?.length) {
				let s = this.#r, n;
				for (; n = s?.shift();) this.#S?.(...n);
			}
			return i;
		}
		clear() {
			return this.#$("delete");
		}
		#$(t) {
			for (let e of this.#z({ allowStale: !0 })) {
				let i = this.#t[e];
				if (this.#e(i)) i.__abortController.abort(/* @__PURE__ */ new Error("deleted"));
				else {
					let s = this.#i[e];
					this.#T && this.#m?.(i, s, t), this.#f && this.#r?.push([
						i,
						s,
						t
					]);
				}
			}
			if (this.#s.clear(), this.#t.fill(void 0), this.#i.fill(void 0), this.#d && this.#F) {
				this.#d.fill(0), this.#F.fill(0);
				for (let e of this.#g ?? []) e !== void 0 && clearTimeout(e);
				this.#g?.fill(void 0);
			}
			if (this.#y && this.#y.fill(0), this.#a = 0, this.#h = 0, this.#_.length = 0, this.#b = 0, this.#n = 0, this.#f && this.#r) {
				let e = this.#r, i;
				for (; i = e?.shift();) this.#S?.(...i);
			}
		}
	};
}));
//#endregion
//#region node_modules/lodash.clonedeep/index.js
var require_lodash_clonedeep = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/** Used to stand-in for `undefined` hash values. */
	var HASH_UNDEFINED = "__lodash_hash_undefined__";
	/** Used as references for various `Number` constants. */
	var MAX_SAFE_INTEGER = 9007199254740991;
	/** `Object#toString` result references. */
	var argsTag = "[object Arguments]";
	var arrayTag = "[object Array]";
	var boolTag = "[object Boolean]";
	var dateTag = "[object Date]";
	var errorTag = "[object Error]";
	var funcTag = "[object Function]";
	var genTag = "[object GeneratorFunction]";
	var mapTag = "[object Map]";
	var numberTag = "[object Number]";
	var objectTag = "[object Object]";
	var promiseTag = "[object Promise]";
	var regexpTag = "[object RegExp]";
	var setTag = "[object Set]";
	var stringTag = "[object String]";
	var symbolTag = "[object Symbol]";
	var weakMapTag = "[object WeakMap]";
	var arrayBufferTag = "[object ArrayBuffer]";
	var dataViewTag = "[object DataView]";
	var float32Tag = "[object Float32Array]";
	var float64Tag = "[object Float64Array]";
	var int8Tag = "[object Int8Array]";
	var int16Tag = "[object Int16Array]";
	var int32Tag = "[object Int32Array]";
	var uint8Tag = "[object Uint8Array]";
	var uint8ClampedTag = "[object Uint8ClampedArray]";
	var uint16Tag = "[object Uint16Array]";
	var uint32Tag = "[object Uint32Array]";
	/**
	* Used to match `RegExp`
	* [syntax characters](http://ecma-international.org/ecma-262/7.0/#sec-patterns).
	*/
	var reRegExpChar = /[\\^$.*+?()[\]{}|]/g;
	/** Used to match `RegExp` flags from their coerced string values. */
	var reFlags = /\w*$/;
	/** Used to detect host constructors (Safari). */
	var reIsHostCtor = /^\[object .+?Constructor\]$/;
	/** Used to detect unsigned integer values. */
	var reIsUint = /^(?:0|[1-9]\d*)$/;
	/** Used to identify `toStringTag` values supported by `_.clone`. */
	var cloneableTags = {};
	cloneableTags[argsTag] = cloneableTags[arrayTag] = cloneableTags[arrayBufferTag] = cloneableTags[dataViewTag] = cloneableTags[boolTag] = cloneableTags[dateTag] = cloneableTags[float32Tag] = cloneableTags[float64Tag] = cloneableTags[int8Tag] = cloneableTags[int16Tag] = cloneableTags[int32Tag] = cloneableTags[mapTag] = cloneableTags[numberTag] = cloneableTags[objectTag] = cloneableTags[regexpTag] = cloneableTags[setTag] = cloneableTags[stringTag] = cloneableTags[symbolTag] = cloneableTags[uint8Tag] = cloneableTags[uint8ClampedTag] = cloneableTags[uint16Tag] = cloneableTags[uint32Tag] = true;
	cloneableTags[errorTag] = cloneableTags[funcTag] = cloneableTags[weakMapTag] = false;
	/** Detect free variable `global` from Node.js. */
	var freeGlobal = typeof global == "object" && global && global.Object === Object && global;
	/** Detect free variable `self`. */
	var freeSelf = typeof self == "object" && self && self.Object === Object && self;
	/** Used as a reference to the global object. */
	var root = freeGlobal || freeSelf || Function("return this")();
	/** Detect free variable `exports`. */
	var freeExports = typeof exports == "object" && exports && !exports.nodeType && exports;
	/** Detect free variable `module`. */
	var freeModule = freeExports && typeof module == "object" && module && !module.nodeType && module;
	/** Detect the popular CommonJS extension `module.exports`. */
	var moduleExports = freeModule && freeModule.exports === freeExports;
	/**
	* Adds the key-value `pair` to `map`.
	*
	* @private
	* @param {Object} map The map to modify.
	* @param {Array} pair The key-value pair to add.
	* @returns {Object} Returns `map`.
	*/
	function addMapEntry(map, pair) {
		map.set(pair[0], pair[1]);
		return map;
	}
	/**
	* Adds `value` to `set`.
	*
	* @private
	* @param {Object} set The set to modify.
	* @param {*} value The value to add.
	* @returns {Object} Returns `set`.
	*/
	function addSetEntry(set, value) {
		set.add(value);
		return set;
	}
	/**
	* A specialized version of `_.forEach` for arrays without support for
	* iteratee shorthands.
	*
	* @private
	* @param {Array} [array] The array to iterate over.
	* @param {Function} iteratee The function invoked per iteration.
	* @returns {Array} Returns `array`.
	*/
	function arrayEach(array, iteratee) {
		var index = -1, length = array ? array.length : 0;
		while (++index < length) if (iteratee(array[index], index, array) === false) break;
		return array;
	}
	/**
	* Appends the elements of `values` to `array`.
	*
	* @private
	* @param {Array} array The array to modify.
	* @param {Array} values The values to append.
	* @returns {Array} Returns `array`.
	*/
	function arrayPush(array, values) {
		var index = -1, length = values.length, offset = array.length;
		while (++index < length) array[offset + index] = values[index];
		return array;
	}
	/**
	* A specialized version of `_.reduce` for arrays without support for
	* iteratee shorthands.
	*
	* @private
	* @param {Array} [array] The array to iterate over.
	* @param {Function} iteratee The function invoked per iteration.
	* @param {*} [accumulator] The initial value.
	* @param {boolean} [initAccum] Specify using the first element of `array` as
	*  the initial value.
	* @returns {*} Returns the accumulated value.
	*/
	function arrayReduce(array, iteratee, accumulator, initAccum) {
		var index = -1, length = array ? array.length : 0;
		if (initAccum && length) accumulator = array[++index];
		while (++index < length) accumulator = iteratee(accumulator, array[index], index, array);
		return accumulator;
	}
	/**
	* The base implementation of `_.times` without support for iteratee shorthands
	* or max array length checks.
	*
	* @private
	* @param {number} n The number of times to invoke `iteratee`.
	* @param {Function} iteratee The function invoked per iteration.
	* @returns {Array} Returns the array of results.
	*/
	function baseTimes(n, iteratee) {
		var index = -1, result = Array(n);
		while (++index < n) result[index] = iteratee(index);
		return result;
	}
	/**
	* Gets the value at `key` of `object`.
	*
	* @private
	* @param {Object} [object] The object to query.
	* @param {string} key The key of the property to get.
	* @returns {*} Returns the property value.
	*/
	function getValue(object, key) {
		return object == null ? void 0 : object[key];
	}
	/**
	* Checks if `value` is a host object in IE < 9.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a host object, else `false`.
	*/
	function isHostObject(value) {
		var result = false;
		if (value != null && typeof value.toString != "function") try {
			result = !!(value + "");
		} catch (e) {}
		return result;
	}
	/**
	* Converts `map` to its key-value pairs.
	*
	* @private
	* @param {Object} map The map to convert.
	* @returns {Array} Returns the key-value pairs.
	*/
	function mapToArray(map) {
		var index = -1, result = Array(map.size);
		map.forEach(function(value, key) {
			result[++index] = [key, value];
		});
		return result;
	}
	/**
	* Creates a unary function that invokes `func` with its argument transformed.
	*
	* @private
	* @param {Function} func The function to wrap.
	* @param {Function} transform The argument transform.
	* @returns {Function} Returns the new function.
	*/
	function overArg(func, transform) {
		return function(arg) {
			return func(transform(arg));
		};
	}
	/**
	* Converts `set` to an array of its values.
	*
	* @private
	* @param {Object} set The set to convert.
	* @returns {Array} Returns the values.
	*/
	function setToArray(set) {
		var index = -1, result = Array(set.size);
		set.forEach(function(value) {
			result[++index] = value;
		});
		return result;
	}
	/** Used for built-in method references. */
	var arrayProto = Array.prototype;
	var funcProto = Function.prototype;
	var objectProto = Object.prototype;
	/** Used to detect overreaching core-js shims. */
	var coreJsData = root["__core-js_shared__"];
	/** Used to detect methods masquerading as native. */
	var maskSrcKey = function() {
		var uid = /[^.]+$/.exec(coreJsData && coreJsData.keys && coreJsData.keys.IE_PROTO || "");
		return uid ? "Symbol(src)_1." + uid : "";
	}();
	/** Used to resolve the decompiled source of functions. */
	var funcToString = funcProto.toString;
	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;
	/**
	* Used to resolve the
	* [`toStringTag`](http://ecma-international.org/ecma-262/7.0/#sec-object.prototype.tostring)
	* of values.
	*/
	var objectToString = objectProto.toString;
	/** Used to detect if a method is native. */
	var reIsNative = RegExp("^" + funcToString.call(hasOwnProperty).replace(reRegExpChar, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$");
	/** Built-in value references. */
	var Buffer = moduleExports ? root.Buffer : void 0;
	var Symbol = root.Symbol;
	var Uint8Array = root.Uint8Array;
	var getPrototype = overArg(Object.getPrototypeOf, Object);
	var objectCreate = Object.create;
	var propertyIsEnumerable = objectProto.propertyIsEnumerable;
	var splice = arrayProto.splice;
	var nativeGetSymbols = Object.getOwnPropertySymbols;
	var nativeIsBuffer = Buffer ? Buffer.isBuffer : void 0;
	var nativeKeys = overArg(Object.keys, Object);
	var DataView = getNative(root, "DataView");
	var Map = getNative(root, "Map");
	var Promise = getNative(root, "Promise");
	var Set = getNative(root, "Set");
	var WeakMap = getNative(root, "WeakMap");
	var nativeCreate = getNative(Object, "create");
	/** Used to detect maps, sets, and weakmaps. */
	var dataViewCtorString = toSource(DataView);
	var mapCtorString = toSource(Map);
	var promiseCtorString = toSource(Promise);
	var setCtorString = toSource(Set);
	var weakMapCtorString = toSource(WeakMap);
	/** Used to convert symbols to primitives and strings. */
	var symbolProto = Symbol ? Symbol.prototype : void 0;
	var symbolValueOf = symbolProto ? symbolProto.valueOf : void 0;
	/**
	* Creates a hash object.
	*
	* @private
	* @constructor
	* @param {Array} [entries] The key-value pairs to cache.
	*/
	function Hash(entries) {
		var index = -1, length = entries ? entries.length : 0;
		this.clear();
		while (++index < length) {
			var entry = entries[index];
			this.set(entry[0], entry[1]);
		}
	}
	/**
	* Removes all key-value entries from the hash.
	*
	* @private
	* @name clear
	* @memberOf Hash
	*/
	function hashClear() {
		this.__data__ = nativeCreate ? nativeCreate(null) : {};
	}
	/**
	* Removes `key` and its value from the hash.
	*
	* @private
	* @name delete
	* @memberOf Hash
	* @param {Object} hash The hash to modify.
	* @param {string} key The key of the value to remove.
	* @returns {boolean} Returns `true` if the entry was removed, else `false`.
	*/
	function hashDelete(key) {
		return this.has(key) && delete this.__data__[key];
	}
	/**
	* Gets the hash value for `key`.
	*
	* @private
	* @name get
	* @memberOf Hash
	* @param {string} key The key of the value to get.
	* @returns {*} Returns the entry value.
	*/
	function hashGet(key) {
		var data = this.__data__;
		if (nativeCreate) {
			var result = data[key];
			return result === HASH_UNDEFINED ? void 0 : result;
		}
		return hasOwnProperty.call(data, key) ? data[key] : void 0;
	}
	/**
	* Checks if a hash value for `key` exists.
	*
	* @private
	* @name has
	* @memberOf Hash
	* @param {string} key The key of the entry to check.
	* @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	*/
	function hashHas(key) {
		var data = this.__data__;
		return nativeCreate ? data[key] !== void 0 : hasOwnProperty.call(data, key);
	}
	/**
	* Sets the hash `key` to `value`.
	*
	* @private
	* @name set
	* @memberOf Hash
	* @param {string} key The key of the value to set.
	* @param {*} value The value to set.
	* @returns {Object} Returns the hash instance.
	*/
	function hashSet(key, value) {
		var data = this.__data__;
		data[key] = nativeCreate && value === void 0 ? HASH_UNDEFINED : value;
		return this;
	}
	Hash.prototype.clear = hashClear;
	Hash.prototype["delete"] = hashDelete;
	Hash.prototype.get = hashGet;
	Hash.prototype.has = hashHas;
	Hash.prototype.set = hashSet;
	/**
	* Creates an list cache object.
	*
	* @private
	* @constructor
	* @param {Array} [entries] The key-value pairs to cache.
	*/
	function ListCache(entries) {
		var index = -1, length = entries ? entries.length : 0;
		this.clear();
		while (++index < length) {
			var entry = entries[index];
			this.set(entry[0], entry[1]);
		}
	}
	/**
	* Removes all key-value entries from the list cache.
	*
	* @private
	* @name clear
	* @memberOf ListCache
	*/
	function listCacheClear() {
		this.__data__ = [];
	}
	/**
	* Removes `key` and its value from the list cache.
	*
	* @private
	* @name delete
	* @memberOf ListCache
	* @param {string} key The key of the value to remove.
	* @returns {boolean} Returns `true` if the entry was removed, else `false`.
	*/
	function listCacheDelete(key) {
		var data = this.__data__, index = assocIndexOf(data, key);
		if (index < 0) return false;
		if (index == data.length - 1) data.pop();
		else splice.call(data, index, 1);
		return true;
	}
	/**
	* Gets the list cache value for `key`.
	*
	* @private
	* @name get
	* @memberOf ListCache
	* @param {string} key The key of the value to get.
	* @returns {*} Returns the entry value.
	*/
	function listCacheGet(key) {
		var data = this.__data__, index = assocIndexOf(data, key);
		return index < 0 ? void 0 : data[index][1];
	}
	/**
	* Checks if a list cache value for `key` exists.
	*
	* @private
	* @name has
	* @memberOf ListCache
	* @param {string} key The key of the entry to check.
	* @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	*/
	function listCacheHas(key) {
		return assocIndexOf(this.__data__, key) > -1;
	}
	/**
	* Sets the list cache `key` to `value`.
	*
	* @private
	* @name set
	* @memberOf ListCache
	* @param {string} key The key of the value to set.
	* @param {*} value The value to set.
	* @returns {Object} Returns the list cache instance.
	*/
	function listCacheSet(key, value) {
		var data = this.__data__, index = assocIndexOf(data, key);
		if (index < 0) data.push([key, value]);
		else data[index][1] = value;
		return this;
	}
	ListCache.prototype.clear = listCacheClear;
	ListCache.prototype["delete"] = listCacheDelete;
	ListCache.prototype.get = listCacheGet;
	ListCache.prototype.has = listCacheHas;
	ListCache.prototype.set = listCacheSet;
	/**
	* Creates a map cache object to store key-value pairs.
	*
	* @private
	* @constructor
	* @param {Array} [entries] The key-value pairs to cache.
	*/
	function MapCache(entries) {
		var index = -1, length = entries ? entries.length : 0;
		this.clear();
		while (++index < length) {
			var entry = entries[index];
			this.set(entry[0], entry[1]);
		}
	}
	/**
	* Removes all key-value entries from the map.
	*
	* @private
	* @name clear
	* @memberOf MapCache
	*/
	function mapCacheClear() {
		this.__data__ = {
			"hash": new Hash(),
			"map": new (Map || ListCache)(),
			"string": new Hash()
		};
	}
	/**
	* Removes `key` and its value from the map.
	*
	* @private
	* @name delete
	* @memberOf MapCache
	* @param {string} key The key of the value to remove.
	* @returns {boolean} Returns `true` if the entry was removed, else `false`.
	*/
	function mapCacheDelete(key) {
		return getMapData(this, key)["delete"](key);
	}
	/**
	* Gets the map value for `key`.
	*
	* @private
	* @name get
	* @memberOf MapCache
	* @param {string} key The key of the value to get.
	* @returns {*} Returns the entry value.
	*/
	function mapCacheGet(key) {
		return getMapData(this, key).get(key);
	}
	/**
	* Checks if a map value for `key` exists.
	*
	* @private
	* @name has
	* @memberOf MapCache
	* @param {string} key The key of the entry to check.
	* @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	*/
	function mapCacheHas(key) {
		return getMapData(this, key).has(key);
	}
	/**
	* Sets the map `key` to `value`.
	*
	* @private
	* @name set
	* @memberOf MapCache
	* @param {string} key The key of the value to set.
	* @param {*} value The value to set.
	* @returns {Object} Returns the map cache instance.
	*/
	function mapCacheSet(key, value) {
		getMapData(this, key).set(key, value);
		return this;
	}
	MapCache.prototype.clear = mapCacheClear;
	MapCache.prototype["delete"] = mapCacheDelete;
	MapCache.prototype.get = mapCacheGet;
	MapCache.prototype.has = mapCacheHas;
	MapCache.prototype.set = mapCacheSet;
	/**
	* Creates a stack cache object to store key-value pairs.
	*
	* @private
	* @constructor
	* @param {Array} [entries] The key-value pairs to cache.
	*/
	function Stack(entries) {
		this.__data__ = new ListCache(entries);
	}
	/**
	* Removes all key-value entries from the stack.
	*
	* @private
	* @name clear
	* @memberOf Stack
	*/
	function stackClear() {
		this.__data__ = new ListCache();
	}
	/**
	* Removes `key` and its value from the stack.
	*
	* @private
	* @name delete
	* @memberOf Stack
	* @param {string} key The key of the value to remove.
	* @returns {boolean} Returns `true` if the entry was removed, else `false`.
	*/
	function stackDelete(key) {
		return this.__data__["delete"](key);
	}
	/**
	* Gets the stack value for `key`.
	*
	* @private
	* @name get
	* @memberOf Stack
	* @param {string} key The key of the value to get.
	* @returns {*} Returns the entry value.
	*/
	function stackGet(key) {
		return this.__data__.get(key);
	}
	/**
	* Checks if a stack value for `key` exists.
	*
	* @private
	* @name has
	* @memberOf Stack
	* @param {string} key The key of the entry to check.
	* @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	*/
	function stackHas(key) {
		return this.__data__.has(key);
	}
	/**
	* Sets the stack `key` to `value`.
	*
	* @private
	* @name set
	* @memberOf Stack
	* @param {string} key The key of the value to set.
	* @param {*} value The value to set.
	* @returns {Object} Returns the stack cache instance.
	*/
	function stackSet(key, value) {
		var cache = this.__data__;
		if (cache instanceof ListCache) {
			var pairs = cache.__data__;
			if (!Map || pairs.length < 199) {
				pairs.push([key, value]);
				return this;
			}
			cache = this.__data__ = new MapCache(pairs);
		}
		cache.set(key, value);
		return this;
	}
	Stack.prototype.clear = stackClear;
	Stack.prototype["delete"] = stackDelete;
	Stack.prototype.get = stackGet;
	Stack.prototype.has = stackHas;
	Stack.prototype.set = stackSet;
	/**
	* Creates an array of the enumerable property names of the array-like `value`.
	*
	* @private
	* @param {*} value The value to query.
	* @param {boolean} inherited Specify returning inherited property names.
	* @returns {Array} Returns the array of property names.
	*/
	function arrayLikeKeys(value, inherited) {
		var result = isArray(value) || isArguments(value) ? baseTimes(value.length, String) : [];
		var length = result.length, skipIndexes = !!length;
		for (var key in value) if ((inherited || hasOwnProperty.call(value, key)) && !(skipIndexes && (key == "length" || isIndex(key, length)))) result.push(key);
		return result;
	}
	/**
	* Assigns `value` to `key` of `object` if the existing value is not equivalent
	* using [`SameValueZero`](http://ecma-international.org/ecma-262/7.0/#sec-samevaluezero)
	* for equality comparisons.
	*
	* @private
	* @param {Object} object The object to modify.
	* @param {string} key The key of the property to assign.
	* @param {*} value The value to assign.
	*/
	function assignValue(object, key, value) {
		var objValue = object[key];
		if (!(hasOwnProperty.call(object, key) && eq(objValue, value)) || value === void 0 && !(key in object)) object[key] = value;
	}
	/**
	* Gets the index at which the `key` is found in `array` of key-value pairs.
	*
	* @private
	* @param {Array} array The array to inspect.
	* @param {*} key The key to search for.
	* @returns {number} Returns the index of the matched value, else `-1`.
	*/
	function assocIndexOf(array, key) {
		var length = array.length;
		while (length--) if (eq(array[length][0], key)) return length;
		return -1;
	}
	/**
	* The base implementation of `_.assign` without support for multiple sources
	* or `customizer` functions.
	*
	* @private
	* @param {Object} object The destination object.
	* @param {Object} source The source object.
	* @returns {Object} Returns `object`.
	*/
	function baseAssign(object, source) {
		return object && copyObject(source, keys(source), object);
	}
	/**
	* The base implementation of `_.clone` and `_.cloneDeep` which tracks
	* traversed objects.
	*
	* @private
	* @param {*} value The value to clone.
	* @param {boolean} [isDeep] Specify a deep clone.
	* @param {boolean} [isFull] Specify a clone including symbols.
	* @param {Function} [customizer] The function to customize cloning.
	* @param {string} [key] The key of `value`.
	* @param {Object} [object] The parent object of `value`.
	* @param {Object} [stack] Tracks traversed objects and their clone counterparts.
	* @returns {*} Returns the cloned value.
	*/
	function baseClone(value, isDeep, isFull, customizer, key, object, stack) {
		var result;
		if (customizer) result = object ? customizer(value, key, object, stack) : customizer(value);
		if (result !== void 0) return result;
		if (!isObject(value)) return value;
		var isArr = isArray(value);
		if (isArr) {
			result = initCloneArray(value);
			if (!isDeep) return copyArray(value, result);
		} else {
			var tag = getTag(value), isFunc = tag == funcTag || tag == genTag;
			if (isBuffer(value)) return cloneBuffer(value, isDeep);
			if (tag == objectTag || tag == argsTag || isFunc && !object) {
				if (isHostObject(value)) return object ? value : {};
				result = initCloneObject(isFunc ? {} : value);
				if (!isDeep) return copySymbols(value, baseAssign(result, value));
			} else {
				if (!cloneableTags[tag]) return object ? value : {};
				result = initCloneByTag(value, tag, baseClone, isDeep);
			}
		}
		stack || (stack = new Stack());
		var stacked = stack.get(value);
		if (stacked) return stacked;
		stack.set(value, result);
		if (!isArr) var props = isFull ? getAllKeys(value) : keys(value);
		arrayEach(props || value, function(subValue, key) {
			if (props) {
				key = subValue;
				subValue = value[key];
			}
			assignValue(result, key, baseClone(subValue, isDeep, isFull, customizer, key, value, stack));
		});
		return result;
	}
	/**
	* The base implementation of `_.create` without support for assigning
	* properties to the created object.
	*
	* @private
	* @param {Object} prototype The object to inherit from.
	* @returns {Object} Returns the new object.
	*/
	function baseCreate(proto) {
		return isObject(proto) ? objectCreate(proto) : {};
	}
	/**
	* The base implementation of `getAllKeys` and `getAllKeysIn` which uses
	* `keysFunc` and `symbolsFunc` to get the enumerable property names and
	* symbols of `object`.
	*
	* @private
	* @param {Object} object The object to query.
	* @param {Function} keysFunc The function to get the keys of `object`.
	* @param {Function} symbolsFunc The function to get the symbols of `object`.
	* @returns {Array} Returns the array of property names and symbols.
	*/
	function baseGetAllKeys(object, keysFunc, symbolsFunc) {
		var result = keysFunc(object);
		return isArray(object) ? result : arrayPush(result, symbolsFunc(object));
	}
	/**
	* The base implementation of `getTag`.
	*
	* @private
	* @param {*} value The value to query.
	* @returns {string} Returns the `toStringTag`.
	*/
	function baseGetTag(value) {
		return objectToString.call(value);
	}
	/**
	* The base implementation of `_.isNative` without bad shim checks.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a native function,
	*  else `false`.
	*/
	function baseIsNative(value) {
		if (!isObject(value) || isMasked(value)) return false;
		return (isFunction(value) || isHostObject(value) ? reIsNative : reIsHostCtor).test(toSource(value));
	}
	/**
	* The base implementation of `_.keys` which doesn't treat sparse arrays as dense.
	*
	* @private
	* @param {Object} object The object to query.
	* @returns {Array} Returns the array of property names.
	*/
	function baseKeys(object) {
		if (!isPrototype(object)) return nativeKeys(object);
		var result = [];
		for (var key in Object(object)) if (hasOwnProperty.call(object, key) && key != "constructor") result.push(key);
		return result;
	}
	/**
	* Creates a clone of  `buffer`.
	*
	* @private
	* @param {Buffer} buffer The buffer to clone.
	* @param {boolean} [isDeep] Specify a deep clone.
	* @returns {Buffer} Returns the cloned buffer.
	*/
	function cloneBuffer(buffer, isDeep) {
		if (isDeep) return buffer.slice();
		var result = new buffer.constructor(buffer.length);
		buffer.copy(result);
		return result;
	}
	/**
	* Creates a clone of `arrayBuffer`.
	*
	* @private
	* @param {ArrayBuffer} arrayBuffer The array buffer to clone.
	* @returns {ArrayBuffer} Returns the cloned array buffer.
	*/
	function cloneArrayBuffer(arrayBuffer) {
		var result = new arrayBuffer.constructor(arrayBuffer.byteLength);
		new Uint8Array(result).set(new Uint8Array(arrayBuffer));
		return result;
	}
	/**
	* Creates a clone of `dataView`.
	*
	* @private
	* @param {Object} dataView The data view to clone.
	* @param {boolean} [isDeep] Specify a deep clone.
	* @returns {Object} Returns the cloned data view.
	*/
	function cloneDataView(dataView, isDeep) {
		var buffer = isDeep ? cloneArrayBuffer(dataView.buffer) : dataView.buffer;
		return new dataView.constructor(buffer, dataView.byteOffset, dataView.byteLength);
	}
	/**
	* Creates a clone of `map`.
	*
	* @private
	* @param {Object} map The map to clone.
	* @param {Function} cloneFunc The function to clone values.
	* @param {boolean} [isDeep] Specify a deep clone.
	* @returns {Object} Returns the cloned map.
	*/
	function cloneMap(map, isDeep, cloneFunc) {
		return arrayReduce(isDeep ? cloneFunc(mapToArray(map), true) : mapToArray(map), addMapEntry, new map.constructor());
	}
	/**
	* Creates a clone of `regexp`.
	*
	* @private
	* @param {Object} regexp The regexp to clone.
	* @returns {Object} Returns the cloned regexp.
	*/
	function cloneRegExp(regexp) {
		var result = new regexp.constructor(regexp.source, reFlags.exec(regexp));
		result.lastIndex = regexp.lastIndex;
		return result;
	}
	/**
	* Creates a clone of `set`.
	*
	* @private
	* @param {Object} set The set to clone.
	* @param {Function} cloneFunc The function to clone values.
	* @param {boolean} [isDeep] Specify a deep clone.
	* @returns {Object} Returns the cloned set.
	*/
	function cloneSet(set, isDeep, cloneFunc) {
		return arrayReduce(isDeep ? cloneFunc(setToArray(set), true) : setToArray(set), addSetEntry, new set.constructor());
	}
	/**
	* Creates a clone of the `symbol` object.
	*
	* @private
	* @param {Object} symbol The symbol object to clone.
	* @returns {Object} Returns the cloned symbol object.
	*/
	function cloneSymbol(symbol) {
		return symbolValueOf ? Object(symbolValueOf.call(symbol)) : {};
	}
	/**
	* Creates a clone of `typedArray`.
	*
	* @private
	* @param {Object} typedArray The typed array to clone.
	* @param {boolean} [isDeep] Specify a deep clone.
	* @returns {Object} Returns the cloned typed array.
	*/
	function cloneTypedArray(typedArray, isDeep) {
		var buffer = isDeep ? cloneArrayBuffer(typedArray.buffer) : typedArray.buffer;
		return new typedArray.constructor(buffer, typedArray.byteOffset, typedArray.length);
	}
	/**
	* Copies the values of `source` to `array`.
	*
	* @private
	* @param {Array} source The array to copy values from.
	* @param {Array} [array=[]] The array to copy values to.
	* @returns {Array} Returns `array`.
	*/
	function copyArray(source, array) {
		var index = -1, length = source.length;
		array || (array = Array(length));
		while (++index < length) array[index] = source[index];
		return array;
	}
	/**
	* Copies properties of `source` to `object`.
	*
	* @private
	* @param {Object} source The object to copy properties from.
	* @param {Array} props The property identifiers to copy.
	* @param {Object} [object={}] The object to copy properties to.
	* @param {Function} [customizer] The function to customize copied values.
	* @returns {Object} Returns `object`.
	*/
	function copyObject(source, props, object, customizer) {
		object || (object = {});
		var index = -1, length = props.length;
		while (++index < length) {
			var key = props[index];
			var newValue = customizer ? customizer(object[key], source[key], key, object, source) : void 0;
			assignValue(object, key, newValue === void 0 ? source[key] : newValue);
		}
		return object;
	}
	/**
	* Copies own symbol properties of `source` to `object`.
	*
	* @private
	* @param {Object} source The object to copy symbols from.
	* @param {Object} [object={}] The object to copy symbols to.
	* @returns {Object} Returns `object`.
	*/
	function copySymbols(source, object) {
		return copyObject(source, getSymbols(source), object);
	}
	/**
	* Creates an array of own enumerable property names and symbols of `object`.
	*
	* @private
	* @param {Object} object The object to query.
	* @returns {Array} Returns the array of property names and symbols.
	*/
	function getAllKeys(object) {
		return baseGetAllKeys(object, keys, getSymbols);
	}
	/**
	* Gets the data for `map`.
	*
	* @private
	* @param {Object} map The map to query.
	* @param {string} key The reference key.
	* @returns {*} Returns the map data.
	*/
	function getMapData(map, key) {
		var data = map.__data__;
		return isKeyable(key) ? data[typeof key == "string" ? "string" : "hash"] : data.map;
	}
	/**
	* Gets the native function at `key` of `object`.
	*
	* @private
	* @param {Object} object The object to query.
	* @param {string} key The key of the method to get.
	* @returns {*} Returns the function if it's native, else `undefined`.
	*/
	function getNative(object, key) {
		var value = getValue(object, key);
		return baseIsNative(value) ? value : void 0;
	}
	/**
	* Creates an array of the own enumerable symbol properties of `object`.
	*
	* @private
	* @param {Object} object The object to query.
	* @returns {Array} Returns the array of symbols.
	*/
	var getSymbols = nativeGetSymbols ? overArg(nativeGetSymbols, Object) : stubArray;
	/**
	* Gets the `toStringTag` of `value`.
	*
	* @private
	* @param {*} value The value to query.
	* @returns {string} Returns the `toStringTag`.
	*/
	var getTag = baseGetTag;
	if (DataView && getTag(new DataView(/* @__PURE__ */ new ArrayBuffer(1))) != dataViewTag || Map && getTag(new Map()) != mapTag || Promise && getTag(Promise.resolve()) != promiseTag || Set && getTag(new Set()) != setTag || WeakMap && getTag(new WeakMap()) != weakMapTag) getTag = function(value) {
		var result = objectToString.call(value), Ctor = result == objectTag ? value.constructor : void 0, ctorString = Ctor ? toSource(Ctor) : void 0;
		if (ctorString) switch (ctorString) {
			case dataViewCtorString: return dataViewTag;
			case mapCtorString: return mapTag;
			case promiseCtorString: return promiseTag;
			case setCtorString: return setTag;
			case weakMapCtorString: return weakMapTag;
		}
		return result;
	};
	/**
	* Initializes an array clone.
	*
	* @private
	* @param {Array} array The array to clone.
	* @returns {Array} Returns the initialized clone.
	*/
	function initCloneArray(array) {
		var length = array.length, result = array.constructor(length);
		if (length && typeof array[0] == "string" && hasOwnProperty.call(array, "index")) {
			result.index = array.index;
			result.input = array.input;
		}
		return result;
	}
	/**
	* Initializes an object clone.
	*
	* @private
	* @param {Object} object The object to clone.
	* @returns {Object} Returns the initialized clone.
	*/
	function initCloneObject(object) {
		return typeof object.constructor == "function" && !isPrototype(object) ? baseCreate(getPrototype(object)) : {};
	}
	/**
	* Initializes an object clone based on its `toStringTag`.
	*
	* **Note:** This function only supports cloning values with tags of
	* `Boolean`, `Date`, `Error`, `Number`, `RegExp`, or `String`.
	*
	* @private
	* @param {Object} object The object to clone.
	* @param {string} tag The `toStringTag` of the object to clone.
	* @param {Function} cloneFunc The function to clone values.
	* @param {boolean} [isDeep] Specify a deep clone.
	* @returns {Object} Returns the initialized clone.
	*/
	function initCloneByTag(object, tag, cloneFunc, isDeep) {
		var Ctor = object.constructor;
		switch (tag) {
			case arrayBufferTag: return cloneArrayBuffer(object);
			case boolTag:
			case dateTag: return new Ctor(+object);
			case dataViewTag: return cloneDataView(object, isDeep);
			case float32Tag:
			case float64Tag:
			case int8Tag:
			case int16Tag:
			case int32Tag:
			case uint8Tag:
			case uint8ClampedTag:
			case uint16Tag:
			case uint32Tag: return cloneTypedArray(object, isDeep);
			case mapTag: return cloneMap(object, isDeep, cloneFunc);
			case numberTag:
			case stringTag: return new Ctor(object);
			case regexpTag: return cloneRegExp(object);
			case setTag: return cloneSet(object, isDeep, cloneFunc);
			case symbolTag: return cloneSymbol(object);
		}
	}
	/**
	* Checks if `value` is a valid array-like index.
	*
	* @private
	* @param {*} value The value to check.
	* @param {number} [length=MAX_SAFE_INTEGER] The upper bounds of a valid index.
	* @returns {boolean} Returns `true` if `value` is a valid index, else `false`.
	*/
	function isIndex(value, length) {
		length = length == null ? MAX_SAFE_INTEGER : length;
		return !!length && (typeof value == "number" || reIsUint.test(value)) && value > -1 && value % 1 == 0 && value < length;
	}
	/**
	* Checks if `value` is suitable for use as unique object key.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is suitable, else `false`.
	*/
	function isKeyable(value) {
		var type = typeof value;
		return type == "string" || type == "number" || type == "symbol" || type == "boolean" ? value !== "__proto__" : value === null;
	}
	/**
	* Checks if `func` has its source masked.
	*
	* @private
	* @param {Function} func The function to check.
	* @returns {boolean} Returns `true` if `func` is masked, else `false`.
	*/
	function isMasked(func) {
		return !!maskSrcKey && maskSrcKey in func;
	}
	/**
	* Checks if `value` is likely a prototype object.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a prototype, else `false`.
	*/
	function isPrototype(value) {
		var Ctor = value && value.constructor;
		return value === (typeof Ctor == "function" && Ctor.prototype || objectProto);
	}
	/**
	* Converts `func` to its source code.
	*
	* @private
	* @param {Function} func The function to process.
	* @returns {string} Returns the source code.
	*/
	function toSource(func) {
		if (func != null) {
			try {
				return funcToString.call(func);
			} catch (e) {}
			try {
				return func + "";
			} catch (e) {}
		}
		return "";
	}
	/**
	* This method is like `_.clone` except that it recursively clones `value`.
	*
	* @static
	* @memberOf _
	* @since 1.0.0
	* @category Lang
	* @param {*} value The value to recursively clone.
	* @returns {*} Returns the deep cloned value.
	* @see _.clone
	* @example
	*
	* var objects = [{ 'a': 1 }, { 'b': 2 }];
	*
	* var deep = _.cloneDeep(objects);
	* console.log(deep[0] === objects[0]);
	* // => false
	*/
	function cloneDeep(value) {
		return baseClone(value, true, true);
	}
	/**
	* Performs a
	* [`SameValueZero`](http://ecma-international.org/ecma-262/7.0/#sec-samevaluezero)
	* comparison between two values to determine if they are equivalent.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to compare.
	* @param {*} other The other value to compare.
	* @returns {boolean} Returns `true` if the values are equivalent, else `false`.
	* @example
	*
	* var object = { 'a': 1 };
	* var other = { 'a': 1 };
	*
	* _.eq(object, object);
	* // => true
	*
	* _.eq(object, other);
	* // => false
	*
	* _.eq('a', 'a');
	* // => true
	*
	* _.eq('a', Object('a'));
	* // => false
	*
	* _.eq(NaN, NaN);
	* // => true
	*/
	function eq(value, other) {
		return value === other || value !== value && other !== other;
	}
	/**
	* Checks if `value` is likely an `arguments` object.
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an `arguments` object,
	*  else `false`.
	* @example
	*
	* _.isArguments(function() { return arguments; }());
	* // => true
	*
	* _.isArguments([1, 2, 3]);
	* // => false
	*/
	function isArguments(value) {
		return isArrayLikeObject(value) && hasOwnProperty.call(value, "callee") && (!propertyIsEnumerable.call(value, "callee") || objectToString.call(value) == argsTag);
	}
	/**
	* Checks if `value` is classified as an `Array` object.
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an array, else `false`.
	* @example
	*
	* _.isArray([1, 2, 3]);
	* // => true
	*
	* _.isArray(document.body.children);
	* // => false
	*
	* _.isArray('abc');
	* // => false
	*
	* _.isArray(_.noop);
	* // => false
	*/
	var isArray = Array.isArray;
	/**
	* Checks if `value` is array-like. A value is considered array-like if it's
	* not a function and has a `value.length` that's an integer greater than or
	* equal to `0` and less than or equal to `Number.MAX_SAFE_INTEGER`.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is array-like, else `false`.
	* @example
	*
	* _.isArrayLike([1, 2, 3]);
	* // => true
	*
	* _.isArrayLike(document.body.children);
	* // => true
	*
	* _.isArrayLike('abc');
	* // => true
	*
	* _.isArrayLike(_.noop);
	* // => false
	*/
	function isArrayLike(value) {
		return value != null && isLength(value.length) && !isFunction(value);
	}
	/**
	* This method is like `_.isArrayLike` except that it also checks if `value`
	* is an object.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an array-like object,
	*  else `false`.
	* @example
	*
	* _.isArrayLikeObject([1, 2, 3]);
	* // => true
	*
	* _.isArrayLikeObject(document.body.children);
	* // => true
	*
	* _.isArrayLikeObject('abc');
	* // => false
	*
	* _.isArrayLikeObject(_.noop);
	* // => false
	*/
	function isArrayLikeObject(value) {
		return isObjectLike(value) && isArrayLike(value);
	}
	/**
	* Checks if `value` is a buffer.
	*
	* @static
	* @memberOf _
	* @since 4.3.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a buffer, else `false`.
	* @example
	*
	* _.isBuffer(new Buffer(2));
	* // => true
	*
	* _.isBuffer(new Uint8Array(2));
	* // => false
	*/
	var isBuffer = nativeIsBuffer || stubFalse;
	/**
	* Checks if `value` is classified as a `Function` object.
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a function, else `false`.
	* @example
	*
	* _.isFunction(_);
	* // => true
	*
	* _.isFunction(/abc/);
	* // => false
	*/
	function isFunction(value) {
		var tag = isObject(value) ? objectToString.call(value) : "";
		return tag == funcTag || tag == genTag;
	}
	/**
	* Checks if `value` is a valid array-like length.
	*
	* **Note:** This method is loosely based on
	* [`ToLength`](http://ecma-international.org/ecma-262/7.0/#sec-tolength).
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a valid length, else `false`.
	* @example
	*
	* _.isLength(3);
	* // => true
	*
	* _.isLength(Number.MIN_VALUE);
	* // => false
	*
	* _.isLength(Infinity);
	* // => false
	*
	* _.isLength('3');
	* // => false
	*/
	function isLength(value) {
		return typeof value == "number" && value > -1 && value % 1 == 0 && value <= MAX_SAFE_INTEGER;
	}
	/**
	* Checks if `value` is the
	* [language type](http://www.ecma-international.org/ecma-262/7.0/#sec-ecmascript-language-types)
	* of `Object`. (e.g. arrays, functions, objects, regexes, `new Number(0)`, and `new String('')`)
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an object, else `false`.
	* @example
	*
	* _.isObject({});
	* // => true
	*
	* _.isObject([1, 2, 3]);
	* // => true
	*
	* _.isObject(_.noop);
	* // => true
	*
	* _.isObject(null);
	* // => false
	*/
	function isObject(value) {
		var type = typeof value;
		return !!value && (type == "object" || type == "function");
	}
	/**
	* Checks if `value` is object-like. A value is object-like if it's not `null`
	* and has a `typeof` result of "object".
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is object-like, else `false`.
	* @example
	*
	* _.isObjectLike({});
	* // => true
	*
	* _.isObjectLike([1, 2, 3]);
	* // => true
	*
	* _.isObjectLike(_.noop);
	* // => false
	*
	* _.isObjectLike(null);
	* // => false
	*/
	function isObjectLike(value) {
		return !!value && typeof value == "object";
	}
	/**
	* Creates an array of the own enumerable property names of `object`.
	*
	* **Note:** Non-object values are coerced to objects. See the
	* [ES spec](http://ecma-international.org/ecma-262/7.0/#sec-object.keys)
	* for more details.
	*
	* @static
	* @since 0.1.0
	* @memberOf _
	* @category Object
	* @param {Object} object The object to query.
	* @returns {Array} Returns the array of property names.
	* @example
	*
	* function Foo() {
	*   this.a = 1;
	*   this.b = 2;
	* }
	*
	* Foo.prototype.c = 3;
	*
	* _.keys(new Foo);
	* // => ['a', 'b'] (iteration order is not guaranteed)
	*
	* _.keys('hi');
	* // => ['0', '1']
	*/
	function keys(object) {
		return isArrayLike(object) ? arrayLikeKeys(object) : baseKeys(object);
	}
	/**
	* This method returns a new empty array.
	*
	* @static
	* @memberOf _
	* @since 4.13.0
	* @category Util
	* @returns {Array} Returns the new empty array.
	* @example
	*
	* var arrays = _.times(2, _.stubArray);
	*
	* console.log(arrays);
	* // => [[], []]
	*
	* console.log(arrays[0] === arrays[1]);
	* // => false
	*/
	function stubArray() {
		return [];
	}
	/**
	* This method returns `false`.
	*
	* @static
	* @memberOf _
	* @since 4.13.0
	* @category Util
	* @returns {boolean} Returns `false`.
	* @example
	*
	* _.times(2, _.stubFalse);
	* // => [false, false]
	*/
	function stubFalse() {
		return false;
	}
	module.exports = cloneDeep;
}));
//#endregion
//#region node_modules/lru-memoizer/lib/freeze.js
var require_freeze = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.deepFreeze = void 0;
	function deepFreeze(o) {
		if (o) {
			Object.freeze(o);
			Object.getOwnPropertyNames(o).forEach(function(prop) {
				if (o.hasOwnProperty(prop) && o[prop] !== null && (typeof o[prop] === "object" || typeof o[prop] === "function") && o[prop].constructor !== Buffer && !Object.isFrozen(o[prop])) deepFreeze(o[prop]);
			});
		}
		return o;
	}
	exports.deepFreeze = deepFreeze;
}));
//#endregion
//#region node_modules/lru-memoizer/lib/sync.js
var require_sync = /* @__PURE__ */ __commonJSMin(((exports) => {
	var __importDefault = exports && exports.__importDefault || function(mod) {
		return mod && mod.__esModule ? mod : { "default": mod };
	};
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.syncMemoizer = void 0;
	var lru_cache_1 = require_index_min();
	var events_1$1 = __require("events");
	var lodash_clonedeep_1 = __importDefault(require_lodash_clonedeep());
	var freeze_1 = require_freeze();
	function syncMemoizer(options) {
		const cache = new lru_cache_1.LRUCache(options);
		const load = options.load;
		const hash = options.hash;
		const bypass = options.bypass;
		const itemTTL = options.itemTTL;
		const freeze = options.freeze;
		const clone = options.clone;
		const emitter = new events_1$1.EventEmitter();
		const defaultResult = Object.assign({
			del,
			reset: () => cache.clear(),
			keys: () => [...cache.keys()],
			on: emitter.on.bind(emitter),
			once: emitter.once.bind(emitter)
		}, options);
		if (options.disable) return Object.assign(load, defaultResult);
		function del() {
			const key = hash(...arguments);
			cache.delete(key);
		}
		function emit(event, ...parameters) {
			emitter.emit(event, ...parameters);
		}
		function isPromise(result) {
			return result && result.then && typeof result.then === "function";
		}
		function processResult(result) {
			let res = result;
			if (clone) if (isPromise(res)) res = res.then(lodash_clonedeep_1.default);
			else res = (0, lodash_clonedeep_1.default)(res);
			if (freeze) if (isPromise(res)) res = res.then(freeze_1.deepFreeze);
			else (0, freeze_1.deepFreeze)(res);
			return res;
		}
		const result = function(...args) {
			if (bypass && bypass(...args)) {
				emit("miss", ...args);
				return load(...args);
			}
			var key = hash(...args);
			var fromCache = cache.get(key);
			if (fromCache) {
				emit("hit", ...args);
				return processResult(fromCache);
			}
			emit("miss", ...args);
			const result = load(...args);
			if (itemTTL) cache.set(key, result, { ttl: itemTTL(...args.concat([result])) });
			else cache.set(key, result);
			return processResult(result);
		};
		return Object.assign(result, defaultResult);
	}
	exports.syncMemoizer = syncMemoizer;
}));
//#endregion
//#region node_modules/lru-memoizer/lib/async.js
var require_async = /* @__PURE__ */ __commonJSMin(((exports) => {
	var __importDefault = exports && exports.__importDefault || function(mod) {
		return mod && mod.__esModule ? mod : { "default": mod };
	};
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.asyncMemoizer = void 0;
	var lru_cache_1 = require_index_min();
	var events_1 = __require("events");
	var lodash_clonedeep_1 = __importDefault(require_lodash_clonedeep());
	var freeze_1 = require_freeze();
	var sync_1 = require_sync();
	function asyncMemoizer(options) {
		const cache = new lru_cache_1.LRUCache(options);
		const load = options.load;
		const hash = options.hash;
		const bypass = options.bypass;
		const itemTTL = options.itemTTL;
		const freeze = options.freeze;
		const clone = options.clone;
		const queueTTL = options.queueTTL || 1e3;
		const loading = /* @__PURE__ */ new Map();
		const emitter = new events_1.EventEmitter();
		const memoizerMethods = Object.assign({
			del,
			reset: () => cache.clear(),
			keys: () => [...cache.keys()],
			on: emitter.on.bind(emitter),
			once: emitter.once.bind(emitter)
		}, options);
		if (options.disable) return Object.assign(load, memoizerMethods);
		function del(...args) {
			const key = hash(...args);
			cache.delete(key);
		}
		function add(key, parameters, result) {
			if (freeze) result.forEach(freeze_1.deepFreeze);
			if (itemTTL) cache.set(key, result, { ttl: itemTTL(...parameters.concat(result)) });
			else cache.set(key, result);
		}
		function runCallbacks(callbacks, args) {
			for (const callback of callbacks) if (clone) setImmediate(callback, ...args.map(lodash_clonedeep_1.default));
			else setImmediate(callback, ...args);
		}
		function emit(event, ...parameters) {
			emitter.emit(event, ...parameters);
		}
		function memoizedFunction(...args) {
			const parameters = args.slice(0, -1);
			const callback = args.slice(-1).pop();
			let key;
			if (bypass && bypass(...parameters)) {
				emit("miss", ...parameters);
				return load(...args);
			}
			if (parameters.length === 0 && !hash) key = "_";
			else key = hash(...parameters);
			const fromCache = cache.get(key);
			if (fromCache) {
				emit("hit", ...parameters);
				return runCallbacks([callback], [null].concat(fromCache));
			}
			const pendingLoad = loading.get(key);
			if (pendingLoad && pendingLoad.expiresAt > Date.now()) {
				pendingLoad.queue.push(callback);
				emit("queue", ...parameters);
				return;
			}
			emit("miss", ...parameters);
			const started = Date.now();
			const queue = [callback];
			loading.set(key, {
				queue,
				expiresAt: started + queueTTL
			});
			const loadHandler = (...args) => {
				if (!args[0]) add(key, parameters, args.slice(1));
				loading.delete(key);
				emit("loaded", Date.now() - started, ...parameters);
				runCallbacks(queue, args);
			};
			load(...parameters, loadHandler);
		}
		return Object.assign(memoizedFunction, memoizerMethods);
	}
	exports.asyncMemoizer = asyncMemoizer;
	asyncMemoizer.sync = sync_1.syncMemoizer;
}));
//#endregion
//#region node_modules/lru-memoizer/lib/index.js
var require_lib = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = require_async().asyncMemoizer;
}));
//#endregion
//#region node_modules/jwks-rsa/src/wrappers/cache.js
var require_cache = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var logger = require_src$3()("jwks");
	var memoizer = require_lib();
	var { LRUCache } = require_index_min();
	var { promisify, callbackify: callbackify$1 } = __require("util");
	function cacheWrapper(client, { cacheMaxEntries = 5, cacheMaxAge = 6e5, cacheMaxAgeFallback, onStaleCacheFallback }) {
		logger(`Configured caching of signing keys. Max: ${cacheMaxEntries} / Age: ${cacheMaxAge}${cacheMaxAgeFallback ? ` / Fallback: ${cacheMaxAgeFallback}` : ""}`);
		/**
		* cacheMaxAgeFallback: when the JWKS endpoint is unreachable and cacheMaxAge has expired,
		* rather than immediately failing to return a signing key, the lib can continue serving
		* the last known good key for an additional window (cacheMaxAgeFallback ms). This prevents
		* callers from failing on every getSigningKey call during a transient JWKS endpoint downtime.
		*
		* Two load variants: with cacheMaxAgeFallback, maintain a stale-key store so a failed
		* refresh can fall back to the last known good key within the window. Without it, skip
		* the extra cache entirely to avoid any overhead.
		*/
		let load;
		if (cacheMaxAgeFallback) {
			const staleCache = new LRUCache({ max: cacheMaxEntries });
			const getSigningKey = client.getSigningKey.bind(client);
			load = callbackify$1(async (kid) => {
				try {
					const key = await getSigningKey(kid);
					staleCache.set(kid, {
						key,
						fetchedAt: Date.now()
					});
					return key;
				} catch (err) {
					if (err.isEndpointUnavailable) {
						const stale = staleCache.get(kid);
						if (stale && Date.now() - stale.fetchedAt < cacheMaxAge + cacheMaxAgeFallback) {
							logger(`JWKS endpoint unavailable, serving stale signing key for '${kid}': ${err.message}`);
							if (onStaleCacheFallback) onStaleCacheFallback(err, kid, stale.key);
							return stale.key;
						}
						logger(`JWKS endpoint unavailable and no valid stale entry for '${kid}', fallback window expired or key never fetched`);
					}
					throw err;
				}
			});
		} else load = callbackify$1(client.getSigningKey.bind(client));
		return promisify(memoizer({
			hash: (kid) => kid,
			load,
			ttl: cacheMaxAge,
			max: cacheMaxEntries
		}));
	}
	module.exports.default = cacheWrapper;
}));
//#endregion
//#region node_modules/limiter/lib/tokenBucket.js
var require_tokenBucket = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* A hierarchical token bucket for rate limiting. See
	* http://en.wikipedia.org/wiki/Token_bucket for more information.
	* @author John Hurliman <jhurliman@cull.tv>
	*
	* @param {Number} bucketSize Maximum number of tokens to hold in the bucket.
	*  Also known as the burst rate.
	* @param {Number} tokensPerInterval Number of tokens to drip into the bucket
	*  over the course of one interval.
	* @param {String|Number} interval The interval length in milliseconds, or as
	*  one of the following strings: 'second', 'minute', 'hour', day'.
	* @param {TokenBucket} parentBucket Optional. A token bucket that will act as
	*  the parent of this bucket.
	*/
	var TokenBucket = function(bucketSize, tokensPerInterval, interval, parentBucket) {
		this.bucketSize = bucketSize;
		this.tokensPerInterval = tokensPerInterval;
		if (typeof interval === "string") switch (interval) {
			case "sec":
			case "second":
				this.interval = 1e3;
				break;
			case "min":
			case "minute":
				this.interval = 6e4;
				break;
			case "hr":
			case "hour":
				this.interval = 36e5;
				break;
			case "day":
				this.interval = 864e5;
				break;
			default: throw new Error("Invaid interval " + interval);
		}
		else this.interval = interval;
		this.parentBucket = parentBucket;
		this.content = 0;
		this.lastDrip = +/* @__PURE__ */ new Date();
	};
	TokenBucket.prototype = {
		bucketSize: 1,
		tokensPerInterval: 1,
		interval: 1e3,
		parentBucket: null,
		content: 0,
		lastDrip: 0,
		/**
		* Remove the requested number of tokens and fire the given callback. If the
		* bucket (and any parent buckets) contains enough tokens this will happen
		* immediately. Otherwise, the removal and callback will happen when enough
		* tokens become available.
		* @param {Number} count The number of tokens to remove.
		* @param {Function} callback(err, remainingTokens)
		* @returns {Boolean} True if the callback was fired immediately, otherwise
		*  false.
		*/
		removeTokens: function(count, callback) {
			var self = this;
			if (!this.bucketSize) {
				process.nextTick(callback.bind(null, null, count, Number.POSITIVE_INFINITY));
				return true;
			}
			if (count > this.bucketSize) {
				process.nextTick(callback.bind(null, "Requested tokens " + count + " exceeds bucket size " + this.bucketSize, null));
				return false;
			}
			this.drip();
			if (count > this.content) return comeBackLater();
			if (this.parentBucket) return this.parentBucket.removeTokens(count, function(err, remainingTokens) {
				if (err) return callback(err, null);
				if (count > self.content) return comeBackLater();
				self.content -= count;
				callback(null, Math.min(remainingTokens, self.content));
			});
			else {
				this.content -= count;
				process.nextTick(callback.bind(null, null, this.content));
				return true;
			}
			function comeBackLater() {
				var waitInterval = Math.ceil((count - self.content) * (self.interval / self.tokensPerInterval));
				setTimeout(function() {
					self.removeTokens(count, callback);
				}, waitInterval);
				return false;
			}
		},
		/**
		* Attempt to remove the requested number of tokens and return immediately.
		* If the bucket (and any parent buckets) contains enough tokens this will
		* return true, otherwise false is returned.
		* @param {Number} count The number of tokens to remove.
		* @param {Boolean} True if the tokens were successfully removed, otherwise
		*  false.
		*/
		tryRemoveTokens: function(count) {
			if (!this.bucketSize) return true;
			if (count > this.bucketSize) return false;
			this.drip();
			if (count > this.content) return false;
			if (this.parentBucket && !this.parentBucket.tryRemoveTokens(count)) return false;
			this.content -= count;
			return true;
		},
		/**
		* Add any new tokens to the bucket since the last drip.
		* @returns {Boolean} True if new tokens were added, otherwise false.
		*/
		drip: function() {
			if (!this.tokensPerInterval) {
				this.content = this.bucketSize;
				return;
			}
			var now = +/* @__PURE__ */ new Date();
			var deltaMS = Math.max(now - this.lastDrip, 0);
			this.lastDrip = now;
			var dripAmount = deltaMS * (this.tokensPerInterval / this.interval);
			this.content = Math.min(this.content + dripAmount, this.bucketSize);
		}
	};
	module.exports = TokenBucket;
}));
//#endregion
//#region node_modules/limiter/lib/clock.js
var require_clock = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var getMilliseconds = function() {
		if (typeof process !== "undefined" && process.hrtime) {
			var hrtime = process.hrtime();
			var seconds = hrtime[0];
			var nanoseconds = hrtime[1];
			return seconds * 1e3 + Math.floor(nanoseconds / 1e6);
		}
		return (/* @__PURE__ */ new Date()).getTime();
	};
	module.exports = getMilliseconds;
}));
//#endregion
//#region node_modules/limiter/lib/rateLimiter.js
var require_rateLimiter = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var TokenBucket = require_tokenBucket();
	var getMilliseconds = require_clock();
	/**
	* A generic rate limiter. Underneath the hood, this uses a token bucket plus
	* an additional check to limit how many tokens we can remove each interval.
	* @author John Hurliman <jhurliman@jhurliman.org>
	*
	* @param {Number} tokensPerInterval Maximum number of tokens that can be
	*  removed at any given moment and over the course of one interval.
	* @param {String|Number} interval The interval length in milliseconds, or as
	*  one of the following strings: 'second', 'minute', 'hour', day'.
	* @param {Boolean} fireImmediately Optional. Whether or not the callback
	*  will fire immediately when rate limiting is in effect (default is false).
	*/
	var RateLimiter = function(tokensPerInterval, interval, fireImmediately) {
		this.tokenBucket = new TokenBucket(tokensPerInterval, tokensPerInterval, interval, null);
		this.tokenBucket.content = tokensPerInterval;
		this.curIntervalStart = getMilliseconds();
		this.tokensThisInterval = 0;
		this.fireImmediately = fireImmediately;
	};
	RateLimiter.prototype = {
		tokenBucket: null,
		curIntervalStart: 0,
		tokensThisInterval: 0,
		fireImmediately: false,
		/**
		* Remove the requested number of tokens and fire the given callback. If the
		* rate limiter contains enough tokens and we haven't spent too many tokens
		* in this interval already, this will happen immediately. Otherwise, the
		* removal and callback will happen when enough tokens become available.
		* @param {Number} count The number of tokens to remove.
		* @param {Function} callback(err, remainingTokens)
		* @returns {Boolean} True if the callback was fired immediately, otherwise
		*  false.
		*/
		removeTokens: function(count, callback) {
			if (count > this.tokenBucket.bucketSize) {
				process.nextTick(callback.bind(null, "Requested tokens " + count + " exceeds maximum tokens per interval " + this.tokenBucket.bucketSize, null));
				return false;
			}
			var self = this;
			var now = getMilliseconds();
			if (now < this.curIntervalStart || now - this.curIntervalStart >= this.tokenBucket.interval) {
				this.curIntervalStart = now;
				this.tokensThisInterval = 0;
			}
			if (count > this.tokenBucket.tokensPerInterval - this.tokensThisInterval) {
				if (this.fireImmediately) process.nextTick(callback.bind(null, null, -1));
				else {
					var waitInterval = Math.ceil(this.curIntervalStart + this.tokenBucket.interval - now);
					setTimeout(function() {
						self.tokenBucket.removeTokens(count, afterTokensRemoved);
					}, waitInterval);
				}
				return false;
			}
			return this.tokenBucket.removeTokens(count, afterTokensRemoved);
			function afterTokensRemoved(err, tokensRemaining) {
				if (err) return callback(err, null);
				self.tokensThisInterval += count;
				callback(null, tokensRemaining);
			}
		},
		/**
		* Attempt to remove the requested number of tokens and return immediately.
		* If the bucket (and any parent buckets) contains enough tokens and we
		* haven't spent too many tokens in this interval already, this will return
		* true. Otherwise, false is returned.
		* @param {Number} count The number of tokens to remove.
		* @param {Boolean} True if the tokens were successfully removed, otherwise
		*  false.
		*/
		tryRemoveTokens: function(count) {
			if (count > this.tokenBucket.bucketSize) return false;
			var now = getMilliseconds();
			if (now < this.curIntervalStart || now - this.curIntervalStart >= this.tokenBucket.interval) {
				this.curIntervalStart = now;
				this.tokensThisInterval = 0;
			}
			if (count > this.tokenBucket.tokensPerInterval - this.tokensThisInterval) return false;
			var removed = this.tokenBucket.tryRemoveTokens(count);
			if (removed) this.tokensThisInterval += count;
			return removed;
		},
		/**
		* Returns the number of tokens remaining in the TokenBucket.
		* @returns {Number} The number of tokens remaining.
		*/
		getTokensRemaining: function() {
			this.tokenBucket.drip();
			return this.tokenBucket.content;
		}
	};
	module.exports = RateLimiter;
}));
//#endregion
//#region node_modules/limiter/index.js
var require_limiter = /* @__PURE__ */ __commonJSMin(((exports) => {
	exports.RateLimiter = require_rateLimiter();
	exports.TokenBucket = require_tokenBucket();
}));
//#endregion
//#region node_modules/jwks-rsa/src/errors/JwksRateLimitError.js
var require_JwksRateLimitError = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function JwksRateLimitError(message) {
		Error.call(this, message);
		Error.captureStackTrace(this, this.constructor);
		this.name = "JwksRateLimitError";
		this.message = message;
	}
	JwksRateLimitError.prototype = Object.create(Error.prototype);
	JwksRateLimitError.prototype.constructor = JwksRateLimitError;
	module.exports = JwksRateLimitError;
}));
//#endregion
//#region node_modules/jwks-rsa/src/wrappers/rateLimit.js
var require_rateLimit = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var logger = require_src$3()("jwks");
	var { RateLimiter } = require_limiter();
	var JwksRateLimitError = require_JwksRateLimitError();
	function rateLimitWrapper(client, { jwksRequestsPerMinute = 10 }) {
		const getSigningKey = client.getSigningKey.bind(client);
		const limiter = new RateLimiter(jwksRequestsPerMinute, "minute", true);
		logger(`Configured rate limiting to JWKS endpoint at ${jwksRequestsPerMinute}/minute`);
		return async (kid) => await new Promise((resolve, reject) => {
			limiter.removeTokens(1, async (err, remaining) => {
				if (err) reject(err);
				logger("Requests to the JWKS endpoint available for the next minute:", remaining);
				if (remaining < 0) {
					logger("Too many requests to the JWKS endpoint");
					reject(new JwksRateLimitError("Too many requests to the JWKS endpoint"));
				} else try {
					resolve(await getSigningKey(kid));
				} catch (error) {
					reject(error);
				}
			});
		});
	}
	module.exports.default = rateLimitWrapper;
}));
//#endregion
//#region node_modules/jwks-rsa/src/wrappers/interceptor.js
var require_interceptor = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var retrieveSigningKeys = require_utils$1().retrieveSigningKeys;
	/**
	* Uses getKeysInterceptor to allow users to retrieve keys from a file,
	* external cache, or provided object before falling back to the jwksUri endpoint
	*/
	function getKeysInterceptor(client, { getKeysInterceptor }) {
		const getSigningKey = client.getSigningKey.bind(client);
		return async (kid) => {
			const keys = await getKeysInterceptor();
			let signingKeys;
			if (keys && keys.length) signingKeys = await retrieveSigningKeys(keys);
			if (signingKeys && signingKeys.length) {
				const key = signingKeys.find((k) => !kid || k.kid === kid);
				if (key) return key;
			}
			return getSigningKey(kid);
		};
	}
	module.exports.default = getKeysInterceptor;
}));
//#endregion
//#region node_modules/jwks-rsa/src/wrappers/callbackSupport.js
var require_callbackSupport = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var { callbackify } = __require("util");
	var callbackSupport = (client) => {
		const getSigningKey = client.getSigningKey.bind(client);
		return (kid, cb) => {
			if (cb) return callbackify(getSigningKey)(kid, cb);
			return getSigningKey(kid);
		};
	};
	module.exports.default = callbackSupport;
}));
//#endregion
//#region node_modules/jwks-rsa/src/wrappers/index.js
var require_wrappers = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = {
		request: require_request().default,
		cacheSigningKey: require_cache().default,
		rateLimitSigningKey: require_rateLimit().default,
		getKeysInterceptor: require_interceptor().default,
		callbackSupport: require_callbackSupport().default
	};
}));
//#endregion
//#region node_modules/jwks-rsa/src/errors/SigningKeyNotFoundError.js
var require_SigningKeyNotFoundError = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function SigningKeyNotFoundError(message) {
		Error.call(this, message);
		Error.captureStackTrace(this, this.constructor);
		this.name = "SigningKeyNotFoundError";
		this.message = message;
	}
	SigningKeyNotFoundError.prototype = Object.create(Error.prototype);
	SigningKeyNotFoundError.prototype.constructor = SigningKeyNotFoundError;
	module.exports = SigningKeyNotFoundError;
}));
//#endregion
//#region node_modules/jwks-rsa/src/JwksClient.js
var require_JwksClient = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var logger = require_src$3()("jwks");
	var { retrieveSigningKeys } = require_utils$1();
	var { request, cacheSigningKey, rateLimitSigningKey, getKeysInterceptor, callbackSupport } = require_wrappers();
	var JwksError = require_JwksError();
	var SigningKeyNotFoundError = require_SigningKeyNotFoundError();
	var JwksClient = class {
		constructor(options) {
			this.options = {
				rateLimit: false,
				cache: true,
				timeout: 3e4,
				...options
			};
			if (this.options.getKeysInterceptor) this.getSigningKey = getKeysInterceptor(this, options);
			if (this.options.rateLimit) this.getSigningKey = rateLimitSigningKey(this, options);
			if (this.options.cache) this.getSigningKey = cacheSigningKey(this, options);
			this.getSigningKey = callbackSupport(this, options);
		}
		async getKeys() {
			logger(`Fetching keys from '${this.options.jwksUri}'`);
			try {
				const res = await request({
					uri: this.options.jwksUri,
					headers: this.options.requestHeaders,
					agent: this.options.requestAgent,
					timeout: this.options.timeout,
					fetcher: this.options.fetcher
				});
				logger("Keys:", res.keys);
				return res.keys;
			} catch (err) {
				const { errorMsg } = err;
				logger("Failure:", errorMsg || err);
				const error = errorMsg ? new JwksError(errorMsg) : err;
				error.isEndpointUnavailable = true;
				throw error;
			}
		}
		async getSigningKeys() {
			const keys = await this.getKeys();
			if (!keys || !keys.length) throw new JwksError("The JWKS endpoint did not contain any keys");
			const signingKeys = await retrieveSigningKeys(keys);
			if (!signingKeys.length) throw new JwksError("The JWKS endpoint did not contain any signing keys");
			logger("Signing Keys:", signingKeys);
			return signingKeys;
		}
		async getSigningKey(kid) {
			logger(`Fetching signing key for '${kid}'`);
			const keys = await this.getSigningKeys();
			const kidDefined = kid !== void 0 && kid !== null;
			if (!kidDefined && keys.length > 1) {
				logger("No KID specified and JWKS endpoint returned more than 1 key");
				throw new SigningKeyNotFoundError("No KID specified and JWKS endpoint returned more than 1 key");
			}
			const key = keys.find((k) => !kidDefined || k.kid === kid);
			if (key) return key;
			else {
				logger(`Unable to find a signing key that matches '${kid}'`);
				throw new SigningKeyNotFoundError(`Unable to find a signing key that matches '${kid}'`);
			}
		}
	};
	module.exports = { JwksClient };
}));
//#endregion
//#region node_modules/jwks-rsa/src/errors/index.js
var require_errors = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = {
		ArgumentError: require_ArgumentError(),
		JwksError: require_JwksError(),
		JwksRateLimitError: require_JwksRateLimitError(),
		SigningKeyNotFoundError: require_SigningKeyNotFoundError()
	};
}));
//#endregion
//#region node_modules/jwks-rsa/src/integrations/config.js
var require_config = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = [
		"RS256",
		"RS384",
		"RS512",
		"PS256",
		"PS384",
		"PS512",
		"ES256",
		"ES384",
		"ES512",
		"EdDSA"
	];
}));
//#endregion
//#region node_modules/jwks-rsa/src/integrations/hapi.js
var require_hapi = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var { ArgumentError } = require_errors();
	var { JwksClient } = require_JwksClient();
	var supportedAlg = require_config();
	var handleSigningKeyError = (err, cb) => {
		if (err && err.name === "SigningKeyNotFoundError") return cb(err, null, null);
		if (err) return cb(err, null, null);
	};
	/**
	* Call hapiJwt2Key as a Promise
	* @param {object} options 
	* @returns {Promise}
	*/
	module.exports.hapiJwt2KeyAsync = (options) => {
		const secretProvider = module.exports.hapiJwt2Key(options);
		return function(decoded) {
			return new Promise((resolve, reject) => {
				const cb = (err, key) => {
					!key || err ? reject(err) : resolve({ key });
				};
				secretProvider(decoded, cb);
			});
		};
	};
	module.exports.hapiJwt2Key = function(options) {
		if (options === null || options === void 0) throw new ArgumentError("An options object must be provided when initializing hapiJwt2Key");
		const client = new JwksClient(options);
		const onError = options.handleSigningKeyError || handleSigningKeyError;
		return function secretProvider(decoded, cb) {
			if (!decoded || !decoded.header) return cb(/* @__PURE__ */ new Error("Cannot find a signing certificate if there is no header"), null, null);
			if (!supportedAlg.includes(decoded.header.alg)) return cb(/* @__PURE__ */ new Error("Unsupported algorithm " + decoded.header.alg + " supplied."), null, null);
			client.getSigningKey(decoded.header.kid).then((key) => {
				return cb(null, key.publicKey || key.rsaPublicKey, key);
			}).catch((err) => {
				return onError(err, (newError) => cb(newError, null, null));
			});
		};
	};
}));
//#endregion
//#region node_modules/jwks-rsa/src/integrations/express.js
var require_express = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var { ArgumentError } = require_errors();
	var { JwksClient } = require_JwksClient();
	var supportedAlg = require_config();
	var handleSigningKeyError = (err, cb) => {
		if (err && err.name === "SigningKeyNotFoundError") return cb(null);
		if (err) return cb(err);
	};
	module.exports.expressJwtSecret = function(options) {
		if (options === null || options === void 0) throw new ArgumentError("An options object must be provided when initializing expressJwtSecret");
		const client = new JwksClient(options);
		const onError = options.handleSigningKeyError || handleSigningKeyError;
		const expressJwt7Provider = async (req, token) => {
			if (!token) return;
			const header = token.header;
			if (!header || !supportedAlg.includes(header.alg)) return;
			try {
				const key = await client.getSigningKey(header.kid);
				return key.publicKey || key.rsaPublicKey;
			} catch (err) {
				return new Promise((resolve, reject) => {
					onError(err, (newError) => {
						if (!newError) return resolve();
						reject(newError);
					});
				});
			}
		};
		return function secretProvider(req, header, payload, cb) {
			if (arguments.length === 4) {
				expressJwt7Provider(req, { header }).then((key) => {
					setImmediate(cb, null, key);
				}).catch((err) => {
					setImmediate(cb, err);
				});
				return;
			}
			return expressJwt7Provider(req, arguments[1]);
		};
	};
}));
//#endregion
//#region node_modules/jwks-rsa/src/integrations/koa.js
var require_koa = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var { ArgumentError } = require_errors();
	var { JwksClient } = require_JwksClient();
	var supportedAlg = require_config();
	module.exports.koaJwtSecret = function(options = {}) {
		if (!options.jwksUri) throw new ArgumentError("No JWKS provided. Please provide a jwksUri");
		const client = new JwksClient(options);
		return function secretProvider({ alg, kid } = {}) {
			return new Promise((resolve, reject) => {
				if (!supportedAlg.includes(alg)) return reject(/* @__PURE__ */ new Error("Missing / invalid token algorithm"));
				client.getSigningKey(kid).then((key) => {
					resolve(key.publicKey || key.rsaPublicKey);
				}).catch((err) => {
					if (options.handleSigningKeyError) return options.handleSigningKeyError(err).then(reject);
					return reject(err);
				});
			});
		};
	};
}));
//#endregion
//#region node_modules/jwks-rsa/src/integrations/passport.js
var require_passport = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var jose = (init_webapi(), __toCommonJS(webapi_exports));
	var { ArgumentError } = require_errors();
	var { JwksClient } = require_JwksClient();
	var supportedAlg = require_config();
	var handleSigningKeyError = (err, cb) => {
		if (err && err.name === "SigningKeyNotFoundError") return cb(null);
		if (err) return cb(err);
	};
	module.exports.passportJwtSecret = function(options) {
		if (options === null || options === void 0) throw new ArgumentError("An options object must be provided when initializing passportJwtSecret");
		if (!options.jwksUri) throw new ArgumentError("No JWKS provided. Please provide a jwksUri");
		const client = new JwksClient(options);
		const onError = options.handleSigningKeyError || handleSigningKeyError;
		return function secretProvider(req, rawJwtToken, cb) {
			let decoded;
			try {
				decoded = {
					payload: jose.decodeJwt(rawJwtToken),
					header: jose.decodeProtectedHeader(rawJwtToken)
				};
			} catch (err) {
				decoded = null;
			}
			if (!decoded || !supportedAlg.includes(decoded.header.alg)) return cb(null, null);
			client.getSigningKey(decoded.header.kid).then((key) => {
				cb(null, key.publicKey || key.rsaPublicKey);
			}).catch((err) => {
				onError(err, (newError) => cb(newError, null));
			});
		};
	};
}));
//#endregion
//#region node_modules/jwks-rsa/src/index.js
var require_src = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var { JwksClient } = require_JwksClient();
	var errors = require_errors();
	var { hapiJwt2Key, hapiJwt2KeyAsync } = require_hapi();
	var { expressJwtSecret } = require_express();
	var { koaJwtSecret } = require_koa();
	var { passportJwtSecret } = require_passport();
	module.exports = (options) => {
		return new JwksClient(options);
	};
	module.exports.JwksClient = JwksClient;
	module.exports.ArgumentError = errors.ArgumentError;
	module.exports.JwksError = errors.JwksError;
	module.exports.JwksRateLimitError = errors.JwksRateLimitError;
	module.exports.SigningKeyNotFoundError = errors.SigningKeyNotFoundError;
	module.exports.expressJwtSecret = expressJwtSecret;
	module.exports.hapiJwt2Key = hapiJwt2Key;
	module.exports.hapiJwt2KeyAsync = hapiJwt2KeyAsync;
	module.exports.koaJwtSecret = koaJwtSecret;
	module.exports.passportJwtSecret = passportJwtSecret;
}));
//#endregion
//#region node_modules/firebase-admin/lib/utils/jwt.js
/*! firebase-admin v14.2.0 */
var require_jwt = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* Copyright 2021 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.JwtErrorCode = exports.JwtError = exports.EmulatorSignatureVerifier = exports.PublicKeySignatureVerifier = exports.UrlKeyFetcher = exports.JwksFetcher = exports.ALGORITHM_ES256 = exports.ALGORITHM_RS256 = void 0;
	exports.verifyJwtSignature = verifyJwtSignature;
	exports.decodeJwt = decodeJwt;
	var validator = require_validator();
	var jwt = require_jsonwebtoken();
	var jwks = require_src();
	var api_request_1 = require_api_request();
	exports.ALGORITHM_RS256 = "RS256";
	exports.ALGORITHM_ES256 = "ES256";
	var JWT_CALLBACK_ERROR_PREFIX = "error in secret or public key callback: ";
	var NO_MATCHING_KID_ERROR_MESSAGE = "no-matching-kid-error";
	var NO_KID_IN_HEADER_ERROR_MESSAGE = "no-kid-in-header-error";
	var HOUR_IN_SECONDS = 3600;
	var JwksFetcher = class {
		constructor(jwksUrl, httpAgent) {
			this.publicKeysExpireAt = 0;
			if (!validator.isURL(jwksUrl)) throw new Error("The provided JWKS URL is not a valid URL.");
			this.client = jwks({
				jwksUri: jwksUrl,
				cache: false,
				requestAgent: httpAgent
			});
		}
		fetchPublicKeys() {
			if (this.shouldRefresh()) return this.refresh();
			return Promise.resolve(this.publicKeys);
		}
		shouldRefresh() {
			return !this.publicKeys || this.publicKeysExpireAt <= Date.now();
		}
		refresh() {
			return this.client.getSigningKeys().then((signingKeys) => {
				this.publicKeysExpireAt = 0;
				const newKeys = signingKeys.reduce((map, signingKey) => {
					map[signingKey.kid] = signingKey.getPublicKey();
					return map;
				}, {});
				this.publicKeysExpireAt = Date.now() + HOUR_IN_SECONDS * 6 * 1e3;
				this.publicKeys = newKeys;
				return newKeys;
			}).catch((err) => {
				throw new Error(`Error fetching Json Web Keys: ${err.message}`);
			});
		}
	};
	exports.JwksFetcher = JwksFetcher;
	/**
	* Class to fetch public keys from a client certificates URL.
	*/
	var UrlKeyFetcher = class {
		constructor(clientCertUrl, httpAgent) {
			this.clientCertUrl = clientCertUrl;
			this.httpAgent = httpAgent;
			this.publicKeysExpireAt = 0;
			if (!validator.isURL(clientCertUrl)) throw new Error("The provided public client certificate URL is not a valid URL.");
		}
		/**
		* Fetches the public keys for the Google certs.
		*
		* @returns A promise fulfilled with public keys for the Google certs.
		*/
		fetchPublicKeys() {
			if (this.shouldRefresh()) return this.refresh();
			return Promise.resolve(this.publicKeys);
		}
		/**
		* Checks if the cached public keys need to be refreshed.
		*
		* @returns Whether the keys should be fetched from the client certs url or not.
		*/
		shouldRefresh() {
			return !this.publicKeys || this.publicKeysExpireAt <= Date.now();
		}
		refresh() {
			const client = new api_request_1.HttpClient();
			const request = {
				method: "GET",
				url: this.clientCertUrl,
				httpAgent: this.httpAgent
			};
			return client.send(request).then((resp) => {
				if (!resp.isJson() || resp.data.error) throw new api_request_1.RequestResponseError(resp);
				this.publicKeysExpireAt = 0;
				if (Object.prototype.hasOwnProperty.call(resp.headers, "cache-control")) resp.headers["cache-control"].split(",").forEach((part) => {
					const subParts = part.trim().split("=");
					if (subParts[0] === "max-age") {
						const maxAge = +subParts[1];
						this.publicKeysExpireAt = Date.now() + maxAge * 1e3;
					}
				});
				this.publicKeys = resp.data;
				return resp.data;
			}).catch((err) => {
				if (err instanceof api_request_1.RequestResponseError) {
					let errorMessage = "Error fetching public keys for Google certs: ";
					const resp = err.response;
					if (resp.isJson() && resp.data.error) {
						errorMessage += `${resp.data.error}`;
						if (resp.data.error_description) errorMessage += " (" + resp.data.error_description + ")";
					} else errorMessage += `${resp.text}`;
					throw new Error(errorMessage);
				}
				throw err;
			});
		}
	};
	exports.UrlKeyFetcher = UrlKeyFetcher;
	exports.PublicKeySignatureVerifier = class PublicKeySignatureVerifier {
		constructor(keyFetcher) {
			this.keyFetcher = keyFetcher;
			if (!validator.isNonNullObject(keyFetcher)) throw new Error("The provided key fetcher is not an object or null.");
		}
		static withCertificateUrl(clientCertUrl, httpAgent) {
			return new PublicKeySignatureVerifier(new UrlKeyFetcher(clientCertUrl, httpAgent));
		}
		static withJwksUrl(jwksUrl, httpAgent) {
			return new PublicKeySignatureVerifier(new JwksFetcher(jwksUrl, httpAgent));
		}
		verify(token) {
			if (!validator.isString(token)) return Promise.reject(new JwtError(JwtErrorCode.INVALID_ARGUMENT, "The provided token must be a string."));
			return verifyJwtSignature(token, getKeyCallback(this.keyFetcher), { algorithms: [exports.ALGORITHM_RS256, exports.ALGORITHM_ES256] }).catch((error) => {
				if (error.code === JwtErrorCode.NO_KID_IN_HEADER) return this.verifyWithoutKid(token);
				throw error;
			});
		}
		verifyWithoutKid(token) {
			return this.keyFetcher.fetchPublicKeys().then((publicKeys) => this.verifyWithAllKeys(token, publicKeys));
		}
		verifyWithAllKeys(token, keys) {
			const promises = [];
			Object.values(keys).forEach((key) => {
				const result = verifyJwtSignature(token, key).then(() => true).catch((error) => {
					if (error.code === JwtErrorCode.TOKEN_EXPIRED) throw error;
					return false;
				});
				promises.push(result);
			});
			return Promise.all(promises).then((result) => {
				if (result.every((r) => r === false)) throw new JwtError(JwtErrorCode.INVALID_SIGNATURE, "Invalid token signature.");
			});
		}
	};
	/**
	* Class for verifying unsigned (emulator) JWTs.
	*/
	var EmulatorSignatureVerifier = class {
		verify(token) {
			return verifyJwtSignature(token, void 0, { algorithms: ["none"] });
		}
	};
	exports.EmulatorSignatureVerifier = EmulatorSignatureVerifier;
	/**
	* Provides a callback to fetch public keys.
	*
	* @param fetcher - KeyFetcher to fetch the keys from.
	* @returns A callback function that can be used to get keys in `jsonwebtoken`.
	*/
	function getKeyCallback(fetcher) {
		return (header, callback) => {
			if (!header.kid) callback(/* @__PURE__ */ new Error(NO_KID_IN_HEADER_ERROR_MESSAGE));
			const kid = header.kid || "";
			fetcher.fetchPublicKeys().then((publicKeys) => {
				if (!Object.prototype.hasOwnProperty.call(publicKeys, kid)) callback(/* @__PURE__ */ new Error(NO_MATCHING_KID_ERROR_MESSAGE));
				else callback(null, publicKeys[kid]);
			}).catch((error) => {
				callback(error);
			});
		};
	}
	/**
	* Verifies the signature of a JWT using the provided secret or a function to fetch
	* the secret or public key.
	*
	* @param token - The JWT to be verified.
	* @param secretOrPublicKey - The secret or a function to fetch the secret or public key.
	* @param options - JWT verification options.
	* @returns A Promise resolving for a token with a valid signature.
	*/
	function verifyJwtSignature(token, secretOrPublicKey, options) {
		if (!validator.isString(token)) return Promise.reject(new JwtError(JwtErrorCode.INVALID_ARGUMENT, "The provided token must be a string."));
		return new Promise((resolve, reject) => {
			jwt.verify(token, secretOrPublicKey, options, (error) => {
				if (!error) return resolve();
				if (error.name === "TokenExpiredError") return reject(new JwtError(JwtErrorCode.TOKEN_EXPIRED, "The provided token has expired. Get a fresh token from your client app and try again."));
				else if (error.name === "JsonWebTokenError") {
					if (error.message && error.message.includes(JWT_CALLBACK_ERROR_PREFIX)) {
						const message = error.message.split(JWT_CALLBACK_ERROR_PREFIX).pop() || "Error fetching public keys.";
						let code = JwtErrorCode.KEY_FETCH_ERROR;
						if (message === NO_MATCHING_KID_ERROR_MESSAGE) code = JwtErrorCode.NO_MATCHING_KID;
						else if (message === NO_KID_IN_HEADER_ERROR_MESSAGE) code = JwtErrorCode.NO_KID_IN_HEADER;
						return reject(new JwtError(code, message));
					}
				}
				return reject(new JwtError(JwtErrorCode.INVALID_SIGNATURE, error.message));
			});
		});
	}
	/**
	* Decodes general purpose Firebase JWTs.
	*
	* @param jwtToken - JWT token to be decoded.
	* @returns Decoded token containing the header and payload.
	*/
	function decodeJwt(jwtToken) {
		if (!validator.isString(jwtToken)) return Promise.reject(new JwtError(JwtErrorCode.INVALID_ARGUMENT, "The provided token must be a string."));
		const fullDecodedToken = jwt.decode(jwtToken, { complete: true });
		if (!fullDecodedToken) return Promise.reject(new JwtError(JwtErrorCode.INVALID_ARGUMENT, "Decoding token failed."));
		const header = fullDecodedToken?.header;
		const payload = fullDecodedToken?.payload;
		return Promise.resolve({
			header,
			payload
		});
	}
	/**
	* Jwt error code structure.
	*
	* @param code - The error code.
	* @param message - The error message.
	* @constructor
	*/
	var JwtError = class extends Error {
		constructor(code, message) {
			super(message);
			this.code = code;
			this.message = message;
		}
	};
	exports.JwtError = JwtError;
	/**
	* JWT error codes.
	*/
	var JwtErrorCode;
	(function(JwtErrorCode) {
		JwtErrorCode["INVALID_ARGUMENT"] = "invalid-argument";
		JwtErrorCode["INVALID_CREDENTIAL"] = "invalid-credential";
		JwtErrorCode["TOKEN_EXPIRED"] = "token-expired";
		JwtErrorCode["INVALID_SIGNATURE"] = "invalid-token";
		JwtErrorCode["NO_MATCHING_KID"] = "no-matching-kid-error";
		JwtErrorCode["NO_KID_IN_HEADER"] = "no-kid-error";
		JwtErrorCode["KEY_FETCH_ERROR"] = "key-fetch-error";
	})(JwtErrorCode || (exports.JwtErrorCode = JwtErrorCode = {}));
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/token-verifier.js
/*! firebase-admin v14.2.0 */
var require_token_verifier = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* Copyright 2018 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.FirebaseTokenVerifier = exports.SESSION_COOKIE_INFO = exports.AUTH_BLOCKING_TOKEN_INFO = exports.ID_TOKEN_INFO = void 0;
	exports.createIdTokenVerifier = createIdTokenVerifier;
	exports.createAuthBlockingTokenVerifier = createAuthBlockingTokenVerifier;
	exports.createSessionCookieVerifier = createSessionCookieVerifier;
	var error_1 = require_error$1();
	var util = require_utils$2();
	var validator = require_validator();
	var jwt_1 = require_jwt();
	var FIREBASE_AUDIENCE = "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit";
	var CLIENT_CERT_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
	var SESSION_COOKIE_CERT_URL = "https://www.googleapis.com/identitytoolkit/v3/relyingparty/publicKeys";
	var EMULATOR_VERIFIER = new jwt_1.EmulatorSignatureVerifier();
	/**
	* User facing token information related to the Firebase ID token.
	*
	* @internal
	*/
	exports.ID_TOKEN_INFO = {
		url: "https://firebase.google.com/docs/auth/admin/verify-id-tokens",
		verifyApiName: "verifyIdToken()",
		jwtName: "Firebase ID token",
		shortName: "ID token",
		expiredErrorCode: error_1.authClientErrorCode.ID_TOKEN_EXPIRED
	};
	/**
	* User facing token information related to the Firebase Auth Blocking token.
	*
	* @internal
	*/
	exports.AUTH_BLOCKING_TOKEN_INFO = {
		url: "https://cloud.google.com/identity-platform/docs/blocking-functions",
		verifyApiName: "_verifyAuthBlockingToken()",
		jwtName: "Firebase Auth Blocking token",
		shortName: "Auth Blocking token",
		expiredErrorCode: error_1.authClientErrorCode.AUTH_BLOCKING_TOKEN_EXPIRED
	};
	/**
	* User facing token information related to the Firebase session cookie.
	*
	* @internal
	*/
	exports.SESSION_COOKIE_INFO = {
		url: "https://firebase.google.com/docs/auth/admin/manage-cookies",
		verifyApiName: "verifySessionCookie()",
		jwtName: "Firebase session cookie",
		shortName: "session cookie",
		expiredErrorCode: error_1.authClientErrorCode.SESSION_COOKIE_EXPIRED
	};
	/**
	* Class for verifying general purpose Firebase JWTs. This verifies ID tokens and session cookies.
	*
	* @internal
	*/
	var FirebaseTokenVerifier = class {
		constructor(clientCertUrl, issuer, tokenInfo, app) {
			this.issuer = issuer;
			this.tokenInfo = tokenInfo;
			this.app = app;
			if (!validator.isURL(clientCertUrl)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "The provided public client certificate URL is an invalid URL.");
			else if (!validator.isURL(issuer)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "The provided JWT issuer is an invalid URL.");
			else if (!validator.isNonNullObject(tokenInfo)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "The provided JWT information is not an object or null.");
			else if (!validator.isURL(tokenInfo.url)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "The provided JWT verification documentation URL is invalid.");
			else if (!validator.isNonEmptyString(tokenInfo.verifyApiName)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "The JWT verify API name must be a non-empty string.");
			else if (!validator.isNonEmptyString(tokenInfo.jwtName)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "The JWT public full name must be a non-empty string.");
			else if (!validator.isNonEmptyString(tokenInfo.shortName)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "The JWT public short name must be a non-empty string.");
			else if (!validator.isNonNullObject(tokenInfo.expiredErrorCode) || !("code" in tokenInfo.expiredErrorCode)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "The JWT expiration error code must be a non-null ErrorInfo object.");
			this.shortNameArticle = tokenInfo.shortName.charAt(0).match(/[aeiou]/i) ? "an" : "a";
			this.signatureVerifier = jwt_1.PublicKeySignatureVerifier.withCertificateUrl(clientCertUrl, app.options.httpAgent);
		}
		/**
		* Verifies the format and signature of a Firebase Auth JWT token.
		*
		* @param jwtToken - The Firebase Auth JWT token to verify.
		* @param isEmulator - Whether to accept Auth Emulator tokens.
		* @returns A promise fulfilled with the decoded claims of the Firebase Auth ID token.
		*/
		verifyJWT(jwtToken, isEmulator = false) {
			if (!validator.isString(jwtToken)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `First argument to ${this.tokenInfo.verifyApiName} must be a ${this.tokenInfo.jwtName} string.`);
			return this.ensureProjectId().then((projectId) => {
				return this.decodeAndVerify(jwtToken, projectId, isEmulator);
			}).then((decoded) => {
				const decodedIdToken = decoded.payload;
				decodedIdToken.uid = decodedIdToken.sub;
				return decodedIdToken;
			});
		}
		/** @alpha */
		_verifyAuthBlockingToken(jwtToken, isEmulator, audience) {
			if (!validator.isString(jwtToken)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, `First argument to ${this.tokenInfo.verifyApiName} must be a ${this.tokenInfo.jwtName} string.`);
			return this.ensureProjectId().then((projectId) => {
				if (typeof audience === "undefined") audience = `${projectId}.cloudfunctions.net/`;
				return this.decodeAndVerify(jwtToken, projectId, isEmulator, audience);
			}).then((decoded) => {
				const decodedAuthBlockingToken = decoded.payload;
				decodedAuthBlockingToken.uid = decodedAuthBlockingToken.sub;
				return decodedAuthBlockingToken;
			});
		}
		ensureProjectId() {
			return util.findProjectId(this.app).then((projectId) => {
				if (!validator.isNonEmptyString(projectId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CREDENTIAL, `Must initialize app with a cert credential or set your Firebase project ID as the GOOGLE_CLOUD_PROJECT environment variable to call ${this.tokenInfo.verifyApiName}.`);
				return Promise.resolve(projectId);
			});
		}
		decodeAndVerify(token, projectId, isEmulator, audience) {
			return this.safeDecode(token).then((decodedToken) => {
				this.verifyContent(decodedToken, projectId, isEmulator, audience);
				return this.verifySignature(token, isEmulator).then(() => decodedToken);
			});
		}
		safeDecode(jwtToken) {
			return (0, jwt_1.decodeJwt)(jwtToken).catch((err) => {
				if (err.code === jwt_1.JwtErrorCode.INVALID_ARGUMENT) {
					const verifyJwtTokenDocsMessage = ` See ${this.tokenInfo.url} for details on how to retrieve ${this.shortNameArticle} ${this.tokenInfo.shortName}.`;
					const errorMessage = `Decoding ${this.tokenInfo.jwtName} failed. Make sure you passed the entire string JWT which represents ${this.shortNameArticle} ${this.tokenInfo.shortName}.` + verifyJwtTokenDocsMessage;
					throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, errorMessage);
				}
				throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, err.message);
			});
		}
		/**
		* Verifies the content of a Firebase Auth JWT.
		*
		* @param fullDecodedToken - The decoded JWT.
		* @param projectId - The Firebase Project Id.
		* @param isEmulator - Whether the token is an Emulator token.
		*/
		verifyContent(fullDecodedToken, projectId, isEmulator, audience) {
			const header = fullDecodedToken && fullDecodedToken.header;
			const payload = fullDecodedToken && fullDecodedToken.payload;
			const projectIdMatchMessage = ` Make sure the ${this.tokenInfo.shortName} comes from the same Firebase project as the service account used to authenticate this SDK.`;
			const verifyJwtTokenDocsMessage = ` See ${this.tokenInfo.url} for details on how to retrieve ${this.shortNameArticle} ${this.tokenInfo.shortName}.`;
			let errorMessage;
			if (!isEmulator && typeof header.kid === "undefined") {
				const isCustomToken = payload.aud === FIREBASE_AUDIENCE;
				const isLegacyCustomToken = header.alg === "HS256" && payload.v === 0 && "d" in payload && "uid" in payload.d;
				if (isCustomToken) errorMessage = `${this.tokenInfo.verifyApiName} expects ${this.shortNameArticle} ${this.tokenInfo.shortName}, but was given a custom token.`;
				else if (isLegacyCustomToken) errorMessage = `${this.tokenInfo.verifyApiName} expects ${this.shortNameArticle} ${this.tokenInfo.shortName}, but was given a legacy custom token.`;
				else errorMessage = `${this.tokenInfo.jwtName} has no "kid" claim.`;
				errorMessage += verifyJwtTokenDocsMessage;
			} else if (!isEmulator && header.alg !== jwt_1.ALGORITHM_RS256) errorMessage = `${this.tokenInfo.jwtName} has incorrect algorithm. Expected "` + jwt_1.ALGORITHM_RS256 + "\" but got \"" + header.alg + "\"." + verifyJwtTokenDocsMessage;
			else if (typeof audience !== "undefined" && !payload.aud.includes(audience)) errorMessage = `${this.tokenInfo.jwtName} has incorrect "aud" (audience) claim. Expected "` + audience + "\" but got \"" + payload.aud + "\"." + verifyJwtTokenDocsMessage;
			else if (typeof audience === "undefined" && payload.aud !== projectId) errorMessage = `${this.tokenInfo.jwtName} has incorrect "aud" (audience) claim. Expected "` + projectId + "\" but got \"" + payload.aud + "\"." + projectIdMatchMessage + verifyJwtTokenDocsMessage;
			else if (payload.iss !== this.issuer + projectId) errorMessage = `${this.tokenInfo.jwtName} has incorrect "iss" (issuer) claim. Expected "${this.issuer}` + projectId + "\" but got \"" + payload.iss + "\"." + projectIdMatchMessage + verifyJwtTokenDocsMessage;
			else if (!(payload.event_type !== void 0 && (payload.event_type === "beforeSendSms" || payload.event_type === "beforeSendEmail"))) {
				if (typeof payload.sub !== "string") errorMessage = `${this.tokenInfo.jwtName} has no "sub" (subject) claim.` + verifyJwtTokenDocsMessage;
				else if (payload.sub === "") errorMessage = `${this.tokenInfo.jwtName} has an empty "sub" (subject) claim.` + verifyJwtTokenDocsMessage;
				else if (payload.sub.length > 128) errorMessage = `${this.tokenInfo.jwtName} has a "sub" (subject) claim longer than 128 characters.` + verifyJwtTokenDocsMessage;
			}
			if (errorMessage) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, errorMessage);
		}
		verifySignature(jwtToken, isEmulator) {
			return (isEmulator ? EMULATOR_VERIFIER : this.signatureVerifier).verify(jwtToken).catch((error) => {
				throw this.mapJwtErrorToAuthError(error);
			});
		}
		/**
		* Maps JwtError to FirebaseAuthError
		*
		* @param error - JwtError to be mapped.
		* @returns FirebaseAuthError or Error instance.
		*/
		mapJwtErrorToAuthError(error) {
			const verifyJwtTokenDocsMessage = ` See ${this.tokenInfo.url} for details on how to retrieve ${this.shortNameArticle} ${this.tokenInfo.shortName}.`;
			if (error.code === jwt_1.JwtErrorCode.TOKEN_EXPIRED) {
				const errorMessage = `${this.tokenInfo.jwtName} has expired. Get a fresh ${this.tokenInfo.shortName} from your client app and try again (auth/${this.tokenInfo.expiredErrorCode.code}).` + verifyJwtTokenDocsMessage;
				return new error_1.FirebaseAuthError(this.tokenInfo.expiredErrorCode, errorMessage);
			} else if (error.code === jwt_1.JwtErrorCode.INVALID_SIGNATURE) {
				const errorMessage = `${this.tokenInfo.jwtName} has invalid signature.` + verifyJwtTokenDocsMessage;
				return new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, errorMessage);
			} else if (error.code === jwt_1.JwtErrorCode.NO_MATCHING_KID) {
				const errorMessage = `${this.tokenInfo.jwtName} has "kid" claim which does not correspond to a known public key. Most likely the ${this.tokenInfo.shortName} is expired, so get a fresh token from your client app and try again.`;
				return new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, errorMessage);
			}
			return new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, error.message);
		}
	};
	exports.FirebaseTokenVerifier = FirebaseTokenVerifier;
	/**
	* Creates a new FirebaseTokenVerifier to verify Firebase ID tokens.
	*
	* @internal
	* @param app - Firebase app instance.
	* @returns FirebaseTokenVerifier
	*/
	function createIdTokenVerifier(app) {
		return new FirebaseTokenVerifier(CLIENT_CERT_URL, "https://securetoken.google.com/", exports.ID_TOKEN_INFO, app);
	}
	/**
	* Creates a new FirebaseTokenVerifier to verify Firebase Auth Blocking tokens.
	*
	* @internal
	* @param app - Firebase app instance.
	* @returns FirebaseTokenVerifier
	*/
	function createAuthBlockingTokenVerifier(app) {
		return new FirebaseTokenVerifier(CLIENT_CERT_URL, "https://securetoken.google.com/", exports.AUTH_BLOCKING_TOKEN_INFO, app);
	}
	/**
	* Creates a new FirebaseTokenVerifier to verify Firebase session cookies.
	*
	* @internal
	* @param app - Firebase app instance.
	* @returns FirebaseTokenVerifier
	*/
	function createSessionCookieVerifier(app) {
		return new FirebaseTokenVerifier(SESSION_COOKIE_CERT_URL, "https://session.firebase.google.com/", exports.SESSION_COOKIE_INFO, app);
	}
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/user-record.js
/*! firebase-admin v14.2.0 */
var require_user_record = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2017 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.UserRecord = exports.UserInfo = exports.UserMetadata = exports.MultiFactorSettings = exports.TotpMultiFactorInfo = exports.TotpInfo = exports.PhoneMultiFactorInfo = exports.MultiFactorInfo = void 0;
	var deep_copy_1 = require_deep_copy();
	var validator_1 = require_validator();
	var utils = require_utils$2();
	var error_1 = require_error$1();
	/**
	* 'REDACTED', encoded as a base64 string.
	*/
	var B64_REDACTED = Buffer.from("REDACTED").toString("base64");
	/**
	* Parses a time stamp string or number and returns the corresponding date if valid.
	*
	* @param time - The unix timestamp string or number in milliseconds.
	* @returns The corresponding date as a UTC string, if valid. Otherwise, null.
	*/
	function parseDate(time) {
		try {
			const date = new Date(parseInt(time, 10));
			if (!isNaN(date.getTime())) return date.toUTCString();
		} catch (e) {}
		return null;
	}
	var MultiFactorId;
	(function(MultiFactorId) {
		MultiFactorId["Phone"] = "phone";
		MultiFactorId["Totp"] = "totp";
	})(MultiFactorId || (MultiFactorId = {}));
	/**
	* Interface representing the common properties of a user-enrolled second factor.
	*/
	var MultiFactorInfo = class {
		/**
		* Initializes the MultiFactorInfo associated subclass using the server side.
		* If no MultiFactorInfo is associated with the response, null is returned.
		*
		* @param response - The server side response.
		* @internal
		*/
		static initMultiFactorInfo(response) {
			let multiFactorInfo = null;
			try {
				if (response.phoneInfo !== void 0) multiFactorInfo = new PhoneMultiFactorInfo(response);
				else if (response.totpInfo !== void 0) multiFactorInfo = new TotpMultiFactorInfo(response);
			} catch (e) {}
			return multiFactorInfo;
		}
		/**
		* Initializes the MultiFactorInfo object using the server side response.
		*
		* @param response - The server side response.
		* @constructor
		* @internal
		*/
		constructor(response) {
			this.initFromServerResponse(response);
		}
		/**
		* Returns a JSON-serializable representation of this object.
		*
		* @returns A JSON-serializable representation of this object.
		*/
		toJSON() {
			return {
				uid: this.uid,
				displayName: this.displayName,
				factorId: this.factorId,
				enrollmentTime: this.enrollmentTime
			};
		}
		/**
		* Initializes the MultiFactorInfo object using the provided server response.
		*
		* @param response - The server side response.
		*/
		initFromServerResponse(response) {
			const factorId = response && this.getFactorId(response);
			if (!factorId || !response || !response.mfaEnrollmentId) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Invalid multi-factor info response");
			utils.addReadonlyGetter(this, "uid", response.mfaEnrollmentId);
			utils.addReadonlyGetter(this, "factorId", factorId);
			utils.addReadonlyGetter(this, "displayName", response.displayName);
			if (response.enrolledAt) utils.addReadonlyGetter(this, "enrollmentTime", new Date(response.enrolledAt).toUTCString());
			else utils.addReadonlyGetter(this, "enrollmentTime", null);
		}
	};
	exports.MultiFactorInfo = MultiFactorInfo;
	/**
	* Interface representing a phone specific user-enrolled second factor.
	*/
	var PhoneMultiFactorInfo = class extends MultiFactorInfo {
		/**
		* Initializes the PhoneMultiFactorInfo object using the server side response.
		*
		* @param response - The server side response.
		* @constructor
		* @internal
		*/
		constructor(response) {
			super(response);
			utils.addReadonlyGetter(this, "phoneNumber", response.phoneInfo);
		}
		/**
		* {@inheritdoc MultiFactorInfo.toJSON}
		*/
		toJSON() {
			return Object.assign(super.toJSON(), { phoneNumber: this.phoneNumber });
		}
		/**
		* Returns the factor ID based on the response provided.
		*
		* @param response - The server side response.
		* @returns The multi-factor ID associated with the provided response. If the response is
		*     not associated with any known multi-factor ID, null is returned.
		*
		* @internal
		*/
		getFactorId(response) {
			return response && response.phoneInfo ? MultiFactorId.Phone : null;
		}
	};
	exports.PhoneMultiFactorInfo = PhoneMultiFactorInfo;
	/**
	* `TotpInfo` struct associated with a second factor
	*/
	var TotpInfo = class {};
	exports.TotpInfo = TotpInfo;
	/**
	* Interface representing a TOTP specific user-enrolled second factor.
	*/
	var TotpMultiFactorInfo = class extends MultiFactorInfo {
		/**
		* Initializes the `TotpMultiFactorInfo` object using the server side response.
		*
		* @param response - The server side response.
		* @constructor
		* @internal
		*/
		constructor(response) {
			super(response);
			utils.addReadonlyGetter(this, "totpInfo", response.totpInfo);
		}
		/**
		* {@inheritdoc MultiFactorInfo.toJSON}
		*/
		toJSON() {
			return Object.assign(super.toJSON(), { totpInfo: this.totpInfo });
		}
		/**
		* Returns the factor ID based on the response provided.
		*
		* @param response - The server side response.
		* @returns The multi-factor ID associated with the provided response. If the response is
		*     not associated with any known multi-factor ID, `null` is returned.
		*
		* @internal
		*/
		getFactorId(response) {
			return response && response.totpInfo ? MultiFactorId.Totp : null;
		}
	};
	exports.TotpMultiFactorInfo = TotpMultiFactorInfo;
	/**
	* The multi-factor related user settings.
	*/
	var MultiFactorSettings = class {
		/**
		* Initializes the `MultiFactor` object using the server side or JWT format response.
		*
		* @param response - The server side response.
		* @constructor
		* @internal
		*/
		constructor(response) {
			const parsedEnrolledFactors = [];
			if (!(0, validator_1.isNonNullObject)(response)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Invalid multi-factor response");
			else if (response.mfaInfo) response.mfaInfo.forEach((factorResponse) => {
				const multiFactorInfo = MultiFactorInfo.initMultiFactorInfo(factorResponse);
				if (multiFactorInfo) parsedEnrolledFactors.push(multiFactorInfo);
			});
			utils.addReadonlyGetter(this, "enrolledFactors", Object.freeze(parsedEnrolledFactors));
		}
		/**
		* Returns a JSON-serializable representation of this multi-factor object.
		*
		* @returns A JSON-serializable representation of this multi-factor object.
		*/
		toJSON() {
			return { enrolledFactors: this.enrolledFactors.map((info) => info.toJSON()) };
		}
	};
	exports.MultiFactorSettings = MultiFactorSettings;
	/**
	* Represents a user's metadata.
	*/
	var UserMetadata = class {
		/**
		* @param response - The server side response returned from the `getAccountInfo`
		*     endpoint.
		* @constructor
		* @internal
		*/
		constructor(response) {
			utils.addReadonlyGetter(this, "creationTime", parseDate(response.createdAt));
			utils.addReadonlyGetter(this, "lastSignInTime", parseDate(response.lastLoginAt));
			const lastRefreshAt = response.lastRefreshAt ? new Date(response.lastRefreshAt).toUTCString() : null;
			utils.addReadonlyGetter(this, "lastRefreshTime", lastRefreshAt);
		}
		/**
		* Returns a JSON-serializable representation of this object.
		*
		* @returns A JSON-serializable representation of this object.
		*/
		toJSON() {
			return {
				lastSignInTime: this.lastSignInTime,
				creationTime: this.creationTime,
				lastRefreshTime: this.lastRefreshTime
			};
		}
	};
	exports.UserMetadata = UserMetadata;
	/**
	* Represents a user's info from a third-party identity provider
	* such as Google or Facebook.
	*/
	var UserInfo = class {
		/**
		* @param response - The server side response returned from the `getAccountInfo`
		*     endpoint.
		* @constructor
		* @internal
		*/
		constructor(response) {
			if (!response.rawId || !response.providerId) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Invalid user info response");
			utils.addReadonlyGetter(this, "uid", response.rawId);
			utils.addReadonlyGetter(this, "displayName", response.displayName);
			utils.addReadonlyGetter(this, "email", response.email);
			utils.addReadonlyGetter(this, "photoURL", response.photoUrl);
			utils.addReadonlyGetter(this, "providerId", response.providerId);
			utils.addReadonlyGetter(this, "phoneNumber", response.phoneNumber);
		}
		/**
		* Returns a JSON-serializable representation of this object.
		*
		* @returns A JSON-serializable representation of this object.
		*/
		toJSON() {
			return {
				uid: this.uid,
				displayName: this.displayName,
				email: this.email,
				photoURL: this.photoURL,
				providerId: this.providerId,
				phoneNumber: this.phoneNumber
			};
		}
	};
	exports.UserInfo = UserInfo;
	/**
	* Represents a user.
	*/
	var UserRecord = class {
		/**
		* @param response - The server side response returned from the getAccountInfo
		*     endpoint.
		* @constructor
		* @internal
		*/
		constructor(response) {
			if (!response.localId) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "INTERNAL ASSERT FAILED: Invalid user response");
			utils.addReadonlyGetter(this, "uid", response.localId);
			utils.addReadonlyGetter(this, "email", response.email);
			utils.addReadonlyGetter(this, "emailVerified", !!response.emailVerified);
			utils.addReadonlyGetter(this, "displayName", response.displayName);
			utils.addReadonlyGetter(this, "photoURL", response.photoUrl);
			utils.addReadonlyGetter(this, "phoneNumber", response.phoneNumber);
			utils.addReadonlyGetter(this, "disabled", response.disabled || false);
			utils.addReadonlyGetter(this, "metadata", new UserMetadata(response));
			const providerData = [];
			for (const entry of response.providerUserInfo || []) providerData.push(new UserInfo(entry));
			utils.addReadonlyGetter(this, "providerData", providerData);
			if (response.passwordHash === B64_REDACTED) utils.addReadonlyGetter(this, "passwordHash", void 0);
			else utils.addReadonlyGetter(this, "passwordHash", response.passwordHash);
			utils.addReadonlyGetter(this, "passwordSalt", response.salt);
			if (response.customAttributes) utils.addReadonlyGetter(this, "customClaims", JSON.parse(response.customAttributes));
			let validAfterTime = null;
			if (typeof response.validSince !== "undefined") validAfterTime = parseDate(parseInt(response.validSince, 10) * 1e3);
			utils.addReadonlyGetter(this, "tokensValidAfterTime", validAfterTime || void 0);
			utils.addReadonlyGetter(this, "tenantId", response.tenantId);
			const multiFactor = new MultiFactorSettings(response);
			if (multiFactor.enrolledFactors.length > 0) utils.addReadonlyGetter(this, "multiFactor", multiFactor);
		}
		/**
		* Returns a JSON-serializable representation of this object.
		*
		* @returns A JSON-serializable representation of this object.
		*/
		toJSON() {
			const json = {
				uid: this.uid,
				email: this.email,
				emailVerified: this.emailVerified,
				displayName: this.displayName,
				photoURL: this.photoURL,
				phoneNumber: this.phoneNumber,
				disabled: this.disabled,
				metadata: this.metadata.toJSON(),
				passwordHash: this.passwordHash,
				passwordSalt: this.passwordSalt,
				customClaims: (0, deep_copy_1.deepCopy)(this.customClaims),
				tokensValidAfterTime: this.tokensValidAfterTime,
				tenantId: this.tenantId
			};
			if (this.multiFactor) json.multiFactor = this.multiFactor.toJSON();
			json.providerData = [];
			for (const entry of this.providerData) json.providerData.push(entry.toJSON());
			return json;
		}
	};
	exports.UserRecord = UserRecord;
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/base-auth.js
/*! firebase-admin v14.2.0 */
var require_base_auth = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* Copyright 2021 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.BaseAuth = void 0;
	exports.createFirebaseTokenGenerator = createFirebaseTokenGenerator;
	var error_1 = require_error$1();
	var deep_copy_1 = require_deep_copy();
	var validator = require_validator();
	var auth_api_request_1 = require_auth_api_request();
	var token_generator_1 = require_token_generator();
	var token_verifier_1 = require_token_verifier();
	var auth_config_1 = require_auth_config();
	var user_record_1 = require_user_record();
	var identifier_1 = require_identifier();
	var crypto_signer_1 = require_crypto_signer();
	/**
	* @internal
	*/
	function createFirebaseTokenGenerator(app, tenantId, isEmulator) {
		try {
			const signer = (isEmulator !== void 0 ? isEmulator : (0, auth_api_request_1.useEmulator)()) ? new token_generator_1.EmulatedSigner() : (0, crypto_signer_1.cryptoSignerFromApp)(app);
			return new token_generator_1.FirebaseTokenGenerator(signer, tenantId);
		} catch (err) {
			throw (0, token_generator_1.handleCryptoSignerError)(err);
		}
	}
	/**
	* Common parent interface for both `Auth` and `TenantAwareAuth` APIs.
	*/
	var BaseAuth = class {
		/**
		* The BaseAuth class constructor.
		*
		* @param app - The FirebaseApp to associate with this Auth instance.
		* @param authRequestHandler - The RPC request handler for this instance.
		* @param tokenGenerator - Optional token generator. If not specified, a
		*     (non-tenant-aware) instance will be created. Use this paramter to
		*     specify a tenant-aware tokenGenerator.
		* @constructor
		* @internal
		*/
		constructor(app, authRequestHandler, tokenGenerator) {
			this.authRequestHandler = authRequestHandler;
			this.emulatorMode = !!this.authRequestHandler.emulatorHostValue;
			if (tokenGenerator) this.tokenGenerator = tokenGenerator;
			else this.tokenGenerator = createFirebaseTokenGenerator(app);
			this.sessionCookieVerifier = (0, token_verifier_1.createSessionCookieVerifier)(app);
			this.idTokenVerifier = (0, token_verifier_1.createIdTokenVerifier)(app);
			this.authBlockingTokenVerifier = (0, token_verifier_1.createAuthBlockingTokenVerifier)(app);
		}
		/**
		* Creates a new Firebase custom token (JWT) that can be sent back to a client
		* device to use to sign in with the client SDKs' `signInWithCustomToken()`
		* methods. (Tenant-aware instances will also embed the tenant ID in the
		* token.)
		*
		* See {@link https://firebase.google.com/docs/auth/admin/create-custom-tokens | Create Custom Tokens}
		* for code samples and detailed documentation.
		*
		* @param uid - The `uid` to use as the custom token's subject.
		* @param developerClaims - Optional additional claims to include
		*   in the custom token's payload.
		*
		* @returns A promise fulfilled with a custom token for the
		*   provided `uid` and payload.
		*/
		createCustomToken(uid, developerClaims) {
			return this.tokenGenerator.createCustomToken(uid, developerClaims);
		}
		/**
		* Verifies a Firebase ID token (JWT). If the token is valid, the promise is
		* fulfilled with the token's decoded claims; otherwise, the promise is
		* rejected.
		*
		* If `checkRevoked` is set to true, first verifies whether the corresponding
		* user is disabled. If yes, an `auth/user-disabled` error is thrown. If no,
		* verifies if the session corresponding to the ID token was revoked. If the
		* corresponding user's session was invalidated, an `auth/id-token-revoked`
		* error is thrown. If not specified the check is not applied.
		*
		* See {@link https://firebase.google.com/docs/auth/admin/verify-id-tokens | Verify ID Tokens}
		* for code samples and detailed documentation.
		*
		* @param idToken - The ID token to verify.
		* @param checkRevoked - Whether to check if the ID token was revoked.
		*   This requires an extra request to the Firebase Auth backend to check
		*   the `tokensValidAfterTime` time for the corresponding user.
		*   When not specified, this additional check is not applied.
		*
		* @returns A promise fulfilled with the
		*   token's decoded claims if the ID token is valid; otherwise, a rejected
		*   promise.
		*/
		verifyIdToken(idToken, checkRevoked = false) {
			const isEmulator = this.emulatorMode;
			return this.idTokenVerifier.verifyJWT(idToken, isEmulator).then((decodedIdToken) => {
				if (checkRevoked || isEmulator) return this.verifyDecodedJWTNotRevokedOrDisabled(decodedIdToken, error_1.authClientErrorCode.ID_TOKEN_REVOKED);
				return decodedIdToken;
			});
		}
		/**
		* Gets the user data for the user corresponding to a given `uid`.
		*
		* See {@link https://firebase.google.com/docs/auth/admin/manage-users#retrieve_user_data | Retrieve user data}
		* for code samples and detailed documentation.
		*
		* @param uid - The `uid` corresponding to the user whose data to fetch.
		*
		* @returns A promise fulfilled with the user
		*   data corresponding to the provided `uid`.
		*/
		getUser(uid) {
			return this.authRequestHandler.getAccountInfoByUid(uid).then((response) => {
				return new user_record_1.UserRecord(response.users[0]);
			});
		}
		/**
		* Gets the user data for the user corresponding to a given email.
		*
		* See {@link https://firebase.google.com/docs/auth/admin/manage-users#retrieve_user_data | Retrieve user data}
		* for code samples and detailed documentation.
		*
		* @param email - The email corresponding to the user whose data to
		*   fetch.
		*
		* @returns A promise fulfilled with the user
		*   data corresponding to the provided email.
		*/
		getUserByEmail(email) {
			return this.authRequestHandler.getAccountInfoByEmail(email).then((response) => {
				return new user_record_1.UserRecord(response.users[0]);
			});
		}
		/**
		* Gets the user data for the user corresponding to a given phone number. The
		* phone number has to conform to the E.164 specification.
		*
		* See {@link https://firebase.google.com/docs/auth/admin/manage-users#retrieve_user_data | Retrieve user data}
		* for code samples and detailed documentation.
		*
		* @param phoneNumber - The phone number corresponding to the user whose
		*   data to fetch.
		*
		* @returns A promise fulfilled with the user
		*   data corresponding to the provided phone number.
		*/
		getUserByPhoneNumber(phoneNumber) {
			return this.authRequestHandler.getAccountInfoByPhoneNumber(phoneNumber).then((response) => {
				return new user_record_1.UserRecord(response.users[0]);
			});
		}
		/**
		* Gets the user data for the user corresponding to a given provider id.
		*
		* See {@link https://firebase.google.com/docs/auth/admin/manage-users#retrieve_user_data | Retrieve user data}
		* for code samples and detailed documentation.
		*
		* @param providerId - The provider ID, for example, "google.com" for the
		*   Google provider.
		* @param uid - The user identifier for the given provider.
		*
		* @returns A promise fulfilled with the user data corresponding to the
		*   given provider id.
		*/
		getUserByProviderUid(providerId, uid) {
			if (providerId === "phone") return this.getUserByPhoneNumber(uid);
			else if (providerId === "email") return this.getUserByEmail(uid);
			return this.authRequestHandler.getAccountInfoByFederatedUid(providerId, uid).then((response) => {
				return new user_record_1.UserRecord(response.users[0]);
			});
		}
		/**
		* Gets the user data corresponding to the specified identifiers.
		*
		* There are no ordering guarantees; in particular, the nth entry in the result list is not
		* guaranteed to correspond to the nth entry in the input parameters list.
		*
		* Only a maximum of 100 identifiers may be supplied. If more than 100 identifiers are supplied,
		* this method throws a FirebaseAuthError.
		*
		* @param identifiers - The identifiers used to indicate which user records should be returned.
		*     Must not have more than 100 entries.
		* @returns A promise that resolves to the corresponding user records.
		* @throws FirebaseAuthError If any of the identifiers are invalid or if more than 100
		*     identifiers are specified.
		*/
		getUsers(identifiers) {
			if (!validator.isArray(identifiers)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "`identifiers` parameter must be an array");
			return this.authRequestHandler.getAccountInfoByIdentifiers(identifiers).then((response) => {
				/**
				* Checks if the specified identifier is within the list of
				* UserRecords.
				*/
				const isUserFound = ((id, userRecords) => {
					return !!userRecords.find((userRecord) => {
						if ((0, identifier_1.isUidIdentifier)(id)) return id.uid === userRecord.uid;
						else if ((0, identifier_1.isEmailIdentifier)(id)) return id.email === userRecord.email;
						else if ((0, identifier_1.isPhoneIdentifier)(id)) return id.phoneNumber === userRecord.phoneNumber;
						else if ((0, identifier_1.isProviderIdentifier)(id)) {
							const matchingUserInfo = userRecord.providerData.find((userInfo) => {
								return id.providerId === userInfo.providerId;
							});
							return !!matchingUserInfo && id.providerUid === matchingUserInfo.uid;
						} else throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "Unhandled identifier type");
					});
				});
				const users = response.users ? response.users.map((user) => new user_record_1.UserRecord(user)) : [];
				return {
					users,
					notFound: identifiers.filter((id) => !isUserFound(id, users))
				};
			});
		}
		/**
		* Retrieves a list of users (single batch only) with a size of `maxResults`
		* starting from the offset as specified by `pageToken`. This is used to
		* retrieve all the users of a specified project in batches.
		*
		* See {@link https://firebase.google.com/docs/auth/admin/manage-users#list_all_users | List all users}
		* for code samples and detailed documentation.
		*
		* @param maxResults - The page size, 1000 if undefined. This is also
		*   the maximum allowed limit.
		* @param pageToken - The next page token. If not specified, returns
		*   users starting without any offset.
		* @returns A promise that resolves with
		*   the current batch of downloaded users and the next page token.
		*/
		listUsers(maxResults, pageToken) {
			return this.authRequestHandler.downloadAccount(maxResults, pageToken).then((response) => {
				const users = [];
				response.users.forEach((userResponse) => {
					users.push(new user_record_1.UserRecord(userResponse));
				});
				const result = {
					users,
					pageToken: response.nextPageToken
				};
				if (typeof result.pageToken === "undefined") delete result.pageToken;
				return result;
			});
		}
		/**
		* Creates a new user.
		*
		* See {@link https://firebase.google.com/docs/auth/admin/manage-users#create_a_user | Create a user}
		* for code samples and detailed documentation.
		*
		* @param properties - The properties to set on the
		*   new user record to be created.
		*
		* @returns A promise fulfilled with the user
		*   data corresponding to the newly created user.
		*/
		createUser(properties) {
			return this.authRequestHandler.createNewAccount(properties).then((uid) => {
				return this.getUser(uid);
			}).catch((error) => {
				if (error.code === "auth/user-not-found") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "Unable to create the user record provided.");
				throw error;
			});
		}
		/**
		* Deletes an existing user.
		*
		* See {@link https://firebase.google.com/docs/auth/admin/manage-users#delete_a_user | Delete a user}
		* for code samples and detailed documentation.
		*
		* @param uid - The `uid` corresponding to the user to delete.
		*
		* @returns An empty promise fulfilled once the user has been
		*   deleted.
		*/
		deleteUser(uid) {
			return this.authRequestHandler.deleteAccount(uid).then(() => {});
		}
		/**
		* Deletes the users specified by the given uids.
		*
		* Deleting a non-existing user won't generate an error (i.e. this method
		* is idempotent.) Non-existing users are considered to be successfully
		* deleted, and are therefore counted in the
		* `DeleteUsersResult.successCount` value.
		*
		* Only a maximum of 1000 identifiers may be supplied. If more than 1000
		* identifiers are supplied, this method throws a FirebaseAuthError.
		*
		* This API is currently rate limited at the server to 1 QPS. If you exceed
		* this, you may get a quota exceeded error. Therefore, if you want to
		* delete more than 1000 users, you may need to add a delay to ensure you
		* don't go over this limit.
		*
		* @param uids - The `uids` corresponding to the users to delete.
		*
		* @returns A Promise that resolves to the total number of successful/failed
		*     deletions, as well as the array of errors that corresponds to the
		*     failed deletions.
		*/
		deleteUsers(uids) {
			if (!validator.isArray(uids)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "`uids` parameter must be an array");
			return this.authRequestHandler.deleteAccounts(uids, true).then((batchDeleteAccountsResponse) => {
				const result = {
					failureCount: 0,
					successCount: uids.length,
					errors: []
				};
				if (!validator.isNonEmptyArray(batchDeleteAccountsResponse.errors)) return result;
				result.failureCount = batchDeleteAccountsResponse.errors.length;
				result.successCount = uids.length - batchDeleteAccountsResponse.errors.length;
				result.errors = batchDeleteAccountsResponse.errors.map((batchDeleteErrorInfo) => {
					if (batchDeleteErrorInfo.index === void 0) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INTERNAL_ERROR, "Corrupt BatchDeleteAccountsResponse detected");
					const errMsgToError = (msg) => {
						const code = msg && msg.startsWith("NOT_DISABLED") ? error_1.authClientErrorCode.USER_NOT_DISABLED : error_1.authClientErrorCode.INTERNAL_ERROR;
						return new error_1.FirebaseAuthError(code, batchDeleteErrorInfo.message);
					};
					return {
						index: batchDeleteErrorInfo.index,
						error: errMsgToError(batchDeleteErrorInfo.message)
					};
				});
				return result;
			});
		}
		/**
		* Updates an existing user.
		*
		* See {@link https://firebase.google.com/docs/auth/admin/manage-users#update_a_user | Update a user}
		* for code samples and detailed documentation.
		*
		* @param uid - The `uid` corresponding to the user to update.
		* @param properties - The properties to update on
		*   the provided user.
		*
		* @returns A promise fulfilled with the
		*   updated user data.
		*/
		updateUser(uid, properties) {
			properties = (0, deep_copy_1.deepCopy)(properties);
			if (properties?.providerToLink) {
				if (properties.providerToLink.providerId === "email") {
					if (typeof properties.email !== "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "Both UpdateRequest.email and UpdateRequest.providerToLink.providerId='email' were set. To link to the email/password provider, only specify the UpdateRequest.email field.");
					properties.email = properties.providerToLink.uid;
					delete properties.providerToLink;
				} else if (properties.providerToLink.providerId === "phone") {
					if (typeof properties.phoneNumber !== "undefined") throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "Both UpdateRequest.phoneNumber and UpdateRequest.providerToLink.providerId='phone' were set. To link to a phone provider, only specify the UpdateRequest.phoneNumber field.");
					properties.phoneNumber = properties.providerToLink.uid;
					delete properties.providerToLink;
				}
			}
			if (properties?.providersToUnlink) {
				if (properties.providersToUnlink.indexOf("phone") !== -1) {
					if (properties.phoneNumber === null) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "Both UpdateRequest.phoneNumber=null and UpdateRequest.providersToUnlink=['phone'] were set. To unlink from a phone provider, only specify the UpdateRequest.phoneNumber=null field.");
				}
			}
			return this.authRequestHandler.updateExistingAccount(uid, properties).then((existingUid) => {
				return this.getUser(existingUid);
			});
		}
		/**
		* Sets additional developer claims on an existing user identified by the
		* provided `uid`, typically used to define user roles and levels of
		* access. These claims should propagate to all devices where the user is
		* already signed in (after token expiration or when token refresh is forced)
		* and the next time the user signs in. If a reserved OIDC claim name
		* is used (sub, iat, iss, etc), an error is thrown. They are set on the
		* authenticated user's ID token JWT.
		*
		* See {@link https://firebase.google.com/docs/auth/admin/custom-claims |
		* Defining user roles and access levels}
		* for code samples and detailed documentation.
		*
		* @param uid - The `uid` of the user to edit.
		* @param customUserClaims - The developer claims to set. If null is
		*   passed, existing custom claims are deleted. Passing a custom claims payload
		*   larger than 1000 bytes will throw an error. Custom claims are added to the
		*   user's ID token which is transmitted on every authenticated request.
		*   For profile non-access related user attributes, use database or other
		*   separate storage systems.
		* @returns A promise that resolves when the operation completes
		*   successfully.
		*/
		setCustomUserClaims(uid, customUserClaims) {
			return this.authRequestHandler.setCustomUserClaims(uid, customUserClaims).then(() => {});
		}
		/**
		* Revokes all refresh tokens for an existing user.
		*
		* This API will update the user's {@link UserRecord.tokensValidAfterTime} to
		* the current UTC. It is important that the server on which this is called has
		* its clock set correctly and synchronized.
		*
		* While this will revoke all sessions for a specified user and disable any
		* new ID tokens for existing sessions from getting minted, existing ID tokens
		* may remain active until their natural expiration (one hour). To verify that
		* ID tokens are revoked, use {@link BaseAuth.verifyIdToken}
		* where `checkRevoked` is set to true.
		*
		* @param uid - The `uid` corresponding to the user whose refresh tokens
		*   are to be revoked.
		*
		* @returns An empty promise fulfilled once the user's refresh
		*   tokens have been revoked.
		*/
		revokeRefreshTokens(uid) {
			return this.authRequestHandler.revokeRefreshTokens(uid).then(() => {});
		}
		/**
		* Imports the provided list of users into Firebase Auth.
		* A maximum of 1000 users are allowed to be imported one at a time.
		* When importing users with passwords,
		* {@link UserImportOptions} are required to be
		* specified.
		* This operation is optimized for bulk imports and will ignore checks on `uid`,
		* `email` and other identifier uniqueness which could result in duplications.
		*
		* @param users - The list of user records to import to Firebase Auth.
		* @param options - The user import options, required when the users provided include
		*   password credentials.
		* @returns A promise that resolves when
		*   the operation completes with the result of the import. This includes the
		*   number of successful imports, the number of failed imports and their
		*   corresponding errors.
		*/
		importUsers(users, options) {
			return this.authRequestHandler.uploadAccount(users, options);
		}
		/**
		* Creates a new Firebase session cookie with the specified options. The created
		* JWT string can be set as a server-side session cookie with a custom cookie
		* policy, and be used for session management. The session cookie JWT will have
		* the same payload claims as the provided ID token.
		*
		* See {@link https://firebase.google.com/docs/auth/admin/manage-cookies | Manage Session Cookies}
		* for code samples and detailed documentation.
		*
		* @param idToken - The Firebase ID token to exchange for a session
		*   cookie.
		* @param sessionCookieOptions - The session
		*   cookie options which includes custom session duration.
		*
		* @returns A promise that resolves on success with the
		*   created session cookie.
		*/
		createSessionCookie(idToken, sessionCookieOptions) {
			if (!validator.isNonNullObject(sessionCookieOptions) || !validator.isNumber(sessionCookieOptions.expiresIn)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_SESSION_COOKIE_DURATION));
			return this.authRequestHandler.createSessionCookie(idToken, sessionCookieOptions.expiresIn);
		}
		/**
		* Verifies a Firebase session cookie. Returns a Promise with the cookie claims.
		* Rejects the promise if the cookie could not be verified.
		*
		* If `checkRevoked` is set to true, first verifies whether the corresponding
		* user is disabled: If yes, an `auth/user-disabled` error is thrown. If no,
		* verifies if the session corresponding to the session cookie was revoked.
		* If the corresponding user's session was invalidated, an
		* `auth/session-cookie-revoked` error is thrown. If not specified the check
		* is not performed.
		*
		* See {@link https://firebase.google.com/docs/auth/admin/manage-cookies#verify_session_cookie_and_check_permissions |
		* Verify Session Cookies}
		* for code samples and detailed documentation
		*
		* @param sessionCookie - The session cookie to verify.
		* @param checkForRevocation -  Whether to check if the session cookie was
		*   revoked. This requires an extra request to the Firebase Auth backend to
		*   check the `tokensValidAfterTime` time for the corresponding user.
		*   When not specified, this additional check is not performed.
		*
		* @returns A promise fulfilled with the
		*   session cookie's decoded claims if the session cookie is valid; otherwise,
		*   a rejected promise.
		*/
		verifySessionCookie(sessionCookie, checkRevoked = false) {
			const isEmulator = this.emulatorMode;
			return this.sessionCookieVerifier.verifyJWT(sessionCookie, isEmulator).then((decodedIdToken) => {
				if (checkRevoked || isEmulator) return this.verifyDecodedJWTNotRevokedOrDisabled(decodedIdToken, error_1.authClientErrorCode.SESSION_COOKIE_REVOKED);
				return decodedIdToken;
			});
		}
		/**
		* Generates the out of band email action link to reset a user's password.
		* The link is generated for the user with the specified email address. The
		* optional  {@link ActionCodeSettings} object
		* defines whether the link is to be handled by a mobile app or browser and the
		* additional state information to be passed in the deep link, etc.
		*
		* @example
		* ```javascript
		* var actionCodeSettings = {
		*   url: 'https://www.example.com/?email=user@example.com',
		*   iOS: {
		*     bundleId: 'com.example.ios'
		*   },
		*   android: {
		*     packageName: 'com.example.android',
		*     installApp: true,
		*     minimumVersion: '12'
		*   },
		*   handleCodeInApp: true,
		*   linkDomain: 'project-id.firebaseapp.com'
		* };
		* admin.auth()
		*     .generatePasswordResetLink('user@example.com', actionCodeSettings)
		*     .then(function(link) {
		*       // The link was successfully generated.
		*     })
		*     .catch(function(error) {
		*       // Some error occurred, you can inspect the code: error.code
		*     });
		* ```
		*
		* @param email - The email address of the user whose password is to be
		*   reset.
		* @param actionCodeSettings - The action
		*     code settings. If specified, the state/continue URL is set as the
		*     "continueUrl" parameter in the password reset link. The default password
		*     reset landing page will use this to display a link to go back to the app
		*     if it is installed.
		*     If the actionCodeSettings is not specified, no URL is appended to the
		*     action URL.
		*     The state URL provided must belong to a domain that is whitelisted by the
		*     developer in the console. Otherwise an error is thrown.
		*     Mobile app redirects are only applicable if the developer configures
		*     and accepts the Firebase Dynamic Links terms of service.
		*     The Android package name and iOS bundle ID are respected only if they
		*     are configured in the same Firebase Auth project.
		* @returns A promise that resolves with the generated link.
		*/
		generatePasswordResetLink(email, actionCodeSettings) {
			return this.authRequestHandler.getEmailActionLink("PASSWORD_RESET", email, actionCodeSettings);
		}
		/**
		* Generates the out of band email action link to verify the user's ownership
		* of the specified email. The {@link ActionCodeSettings} object provided
		* as an argument to this method defines whether the link is to be handled by a
		* mobile app or browser along with additional state information to be passed in
		* the deep link, etc.
		*
		* @example
		* ```javascript
		* var actionCodeSettings = {
		*   url: 'https://www.example.com/cart?email=user@example.com&cartId=123',
		*   iOS: {
		*     bundleId: 'com.example.ios'
		*   },
		*   android: {
		*     packageName: 'com.example.android',
		*     installApp: true,
		*     minimumVersion: '12'
		*   },
		*   handleCodeInApp: true,
		*   linkDomain: 'project-id.firebaseapp.com'
		* };
		* admin.auth()
		*     .generateEmailVerificationLink('user@example.com', actionCodeSettings)
		*     .then(function(link) {
		*       // The link was successfully generated.
		*     })
		*     .catch(function(error) {
		*       // Some error occurred, you can inspect the code: error.code
		*     });
		* ```
		*
		* @param email - The email account to verify.
		* @param actionCodeSettings - The action
		*     code settings. If specified, the state/continue URL is set as the
		*     "continueUrl" parameter in the email verification link. The default email
		*     verification landing page will use this to display a link to go back to
		*     the app if it is installed.
		*     If the actionCodeSettings is not specified, no URL is appended to the
		*     action URL.
		*     The state URL provided must belong to a domain that is whitelisted by the
		*     developer in the console. Otherwise an error is thrown.
		*     Mobile app redirects are only applicable if the developer configures
		*     and accepts the Firebase Dynamic Links terms of service.
		*     The Android package name and iOS bundle ID are respected only if they
		*     are configured in the same Firebase Auth project.
		* @returns A promise that resolves with the generated link.
		*/
		generateEmailVerificationLink(email, actionCodeSettings) {
			return this.authRequestHandler.getEmailActionLink("VERIFY_EMAIL", email, actionCodeSettings);
		}
		/**
		* Generates an out-of-band email action link to verify the user's ownership
		* of the specified email. The {@link ActionCodeSettings} object provided
		* as an argument to this method defines whether the link is to be handled by a
		* mobile app or browser along with additional state information to be passed in
		* the deep link, etc.
		*
		* @param email - The current email account.
		* @param newEmail - The email address the account is being updated to.
		* @param actionCodeSettings - The action
		*     code settings. If specified, the state/continue URL is set as the
		*     "continueUrl" parameter in the email verification link. The default email
		*     verification landing page will use this to display a link to go back to
		*     the app if it is installed.
		*     If the actionCodeSettings is not specified, no URL is appended to the
		*     action URL.
		*     The state URL provided must belong to a domain that is authorized
		*     in the console, or an error will be thrown.
		*     Mobile app redirects are only applicable if the developer configures
		*     and accepts the Firebase Dynamic Links terms of service.
		*     The Android package name and iOS bundle ID are respected only if they
		*     are configured in the same Firebase Auth project.
		* @returns A promise that resolves with the generated link.
		*/
		generateVerifyAndChangeEmailLink(email, newEmail, actionCodeSettings) {
			return this.authRequestHandler.getEmailActionLink("VERIFY_AND_CHANGE_EMAIL", email, actionCodeSettings, newEmail);
		}
		/**
		* Generates the out of band email action link to verify the user's ownership
		* of the specified email. The {@link ActionCodeSettings} object provided
		* as an argument to this method defines whether the link is to be handled by a
		* mobile app or browser along with additional state information to be passed in
		* the deep link, etc.
		*
		* @example
		* ```javascript
		* var actionCodeSettings = {
		*   url: 'https://www.example.com/cart?email=user@example.com&cartId=123',
		*   iOS: {
		*     bundleId: 'com.example.ios'
		*   },
		*   android: {
		*     packageName: 'com.example.android',
		*     installApp: true,
		*     minimumVersion: '12'
		*   },
		*   handleCodeInApp: true,
		*   linkDomain: 'project-id.firebaseapp.com'
		* };
		* admin.auth()
		*     .generateEmailVerificationLink('user@example.com', actionCodeSettings)
		*     .then(function(link) {
		*       // The link was successfully generated.
		*     })
		*     .catch(function(error) {
		*       // Some error occurred, you can inspect the code: error.code
		*     });
		* ```
		*
		* @param email - The email account to verify.
		* @param actionCodeSettings - The action
		*     code settings. If specified, the state/continue URL is set as the
		*     "continueUrl" parameter in the email verification link. The default email
		*     verification landing page will use this to display a link to go back to
		*     the app if it is installed.
		*     If the actionCodeSettings is not specified, no URL is appended to the
		*     action URL.
		*     The state URL provided must belong to a domain that is whitelisted by the
		*     developer in the console. Otherwise an error is thrown.
		*     Mobile app redirects are only applicable if the developer configures
		*     and accepts the Firebase Dynamic Links terms of service.
		*     The Android package name and iOS bundle ID are respected only if they
		*     are configured in the same Firebase Auth project.
		* @returns A promise that resolves with the generated link.
		*/
		generateSignInWithEmailLink(email, actionCodeSettings) {
			return this.authRequestHandler.getEmailActionLink("EMAIL_SIGNIN", email, actionCodeSettings);
		}
		/**
		* Returns the list of existing provider configurations matching the filter
		* provided. At most, 100 provider configs can be listed at a time.
		*
		* SAML and OIDC provider support requires Google Cloud's Identity Platform
		* (GCIP). To learn more about GCIP, including pricing and features,
		* see the {@link https://cloud.google.com/identity-platform | GCIP documentation}.
		*
		* @param options - The provider config filter to apply.
		* @returns A promise that resolves with the list of provider configs meeting the
		*   filter requirements.
		*/
		listProviderConfigs(options) {
			const processResponse = (response, providerConfigs) => {
				const result = { providerConfigs };
				if (Object.prototype.hasOwnProperty.call(response, "nextPageToken")) result.pageToken = response.nextPageToken;
				return result;
			};
			if (options && options.type === "oidc") return this.authRequestHandler.listOAuthIdpConfigs(options.maxResults, options.pageToken).then((response) => {
				const providerConfigs = [];
				response.oauthIdpConfigs.forEach((configResponse) => {
					providerConfigs.push(new auth_config_1.OIDCConfig(configResponse));
				});
				return processResponse(response, providerConfigs);
			});
			else if (options && options.type === "saml") return this.authRequestHandler.listInboundSamlConfigs(options.maxResults, options.pageToken).then((response) => {
				const providerConfigs = [];
				response.inboundSamlConfigs.forEach((configResponse) => {
					providerConfigs.push(new auth_config_1.SAMLConfig(configResponse));
				});
				return processResponse(response, providerConfigs);
			});
			return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ARGUMENT, "\"AuthProviderConfigFilter.type\" must be either \"saml\" or \"oidc\""));
		}
		/**
		* Looks up an Auth provider configuration by the provided ID.
		* Returns a promise that resolves with the provider configuration
		* corresponding to the provider ID specified. If the specified ID does not
		* exist, an `auth/configuration-not-found` error is thrown.
		*
		* SAML and OIDC provider support requires Google Cloud's Identity Platform
		* (GCIP). To learn more about GCIP, including pricing and features,
		* see the {@link https://cloud.google.com/identity-platform | GCIP documentation}.
		*
		* @param providerId - The provider ID corresponding to the provider
		*     config to return.
		* @returns A promise that resolves
		*     with the configuration corresponding to the provided ID.
		*/
		getProviderConfig(providerId) {
			if (auth_config_1.OIDCConfig.isProviderId(providerId)) return this.authRequestHandler.getOAuthIdpConfig(providerId).then((response) => {
				return new auth_config_1.OIDCConfig(response);
			});
			else if (auth_config_1.SAMLConfig.isProviderId(providerId)) return this.authRequestHandler.getInboundSamlConfig(providerId).then((response) => {
				return new auth_config_1.SAMLConfig(response);
			});
			return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID));
		}
		/**
		* Deletes the provider configuration corresponding to the provider ID passed.
		* If the specified ID does not exist, an `auth/configuration-not-found` error
		* is thrown.
		*
		* SAML and OIDC provider support requires Google Cloud's Identity Platform
		* (GCIP). To learn more about GCIP, including pricing and features,
		* see the {@link https://cloud.google.com/identity-platform | GCIP documentation}.
		*
		* @param providerId - The provider ID corresponding to the provider
		*     config to delete.
		* @returns A promise that resolves on completion.
		*/
		deleteProviderConfig(providerId) {
			if (auth_config_1.OIDCConfig.isProviderId(providerId)) return this.authRequestHandler.deleteOAuthIdpConfig(providerId);
			else if (auth_config_1.SAMLConfig.isProviderId(providerId)) return this.authRequestHandler.deleteInboundSamlConfig(providerId);
			return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID));
		}
		/**
		* Returns a promise that resolves with the updated `AuthProviderConfig`
		* corresponding to the provider ID specified.
		* If the specified ID does not exist, an `auth/configuration-not-found` error
		* is thrown.
		*
		* SAML and OIDC provider support requires Google Cloud's Identity Platform
		* (GCIP). To learn more about GCIP, including pricing and features,
		* see the {@link https://cloud.google.com/identity-platform | GCIP documentation}.
		*
		* @param providerId - The provider ID corresponding to the provider
		*     config to update.
		* @param updatedConfig - The updated configuration.
		* @returns A promise that resolves with the updated provider configuration.
		*/
		updateProviderConfig(providerId, updatedConfig) {
			if (!validator.isNonNullObject(updatedConfig)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "Request is missing \"UpdateAuthProviderRequest\" configuration."));
			if (auth_config_1.OIDCConfig.isProviderId(providerId)) return this.authRequestHandler.updateOAuthIdpConfig(providerId, updatedConfig).then((response) => {
				return new auth_config_1.OIDCConfig(response);
			});
			else if (auth_config_1.SAMLConfig.isProviderId(providerId)) return this.authRequestHandler.updateInboundSamlConfig(providerId, updatedConfig).then((response) => {
				return new auth_config_1.SAMLConfig(response);
			});
			return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID));
		}
		/**
		* Returns a promise that resolves with the newly created `AuthProviderConfig`
		* when the new provider configuration is created.
		*
		* SAML and OIDC provider support requires Google Cloud's Identity Platform
		* (GCIP). To learn more about GCIP, including pricing and features,
		* see the {@link https://cloud.google.com/identity-platform | GCIP documentation}.
		*
		* @param config - The provider configuration to create.
		* @returns A promise that resolves with the created provider configuration.
		*/
		createProviderConfig(config) {
			if (!validator.isNonNullObject(config)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_CONFIG, "Request is missing \"AuthProviderConfig\" configuration."));
			if (auth_config_1.OIDCConfig.isProviderId(config.providerId)) return this.authRequestHandler.createOAuthIdpConfig(config).then((response) => {
				return new auth_config_1.OIDCConfig(response);
			});
			else if (auth_config_1.SAMLConfig.isProviderId(config.providerId)) return this.authRequestHandler.createInboundSamlConfig(config).then((response) => {
				return new auth_config_1.SAMLConfig(response);
			});
			return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_PROVIDER_ID));
		}
		/** @alpha */
		_verifyAuthBlockingToken(token, audience) {
			const isEmulator = this.emulatorMode;
			return this.authBlockingTokenVerifier._verifyAuthBlockingToken(token, isEmulator, audience).then((decodedAuthBlockingToken) => {
				return decodedAuthBlockingToken;
			});
		}
		/**
		* Verifies the decoded Firebase issued JWT is not revoked or disabled. Returns a promise that
		* resolves with the decoded claims on success. Rejects the promise with revocation error if revoked
		* or user disabled.
		*
		* @param decodedIdToken - The JWT's decoded claims.
		* @param revocationErrorInfo - The revocation error info to throw on revocation
		*     detection.
		* @returns A promise that will be fulfilled after a successful verification.
		*/
		verifyDecodedJWTNotRevokedOrDisabled(decodedIdToken, revocationErrorInfo) {
			return this.getUser(decodedIdToken.sub).then((user) => {
				if (user.disabled) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.USER_DISABLED, "The user record is disabled.");
				if (user.tokensValidAfterTime) {
					if (decodedIdToken.auth_time * 1e3 < new Date(user.tokensValidAfterTime).getTime()) throw new error_1.FirebaseAuthError(revocationErrorInfo);
				}
				return decodedIdToken;
			});
		}
	};
	exports.BaseAuth = BaseAuth;
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/tenant-manager.js
/*! firebase-admin v14.2.0 */
var require_tenant_manager = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* Copyright 2019 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.TenantManager = exports.TenantAwareAuth = void 0;
	var validator = require_validator();
	var utils = require_utils$2();
	var error_1 = require_error$1();
	var base_auth_1 = require_base_auth();
	var tenant_1 = require_tenant();
	var auth_api_request_1 = require_auth_api_request();
	/**
	* Tenant-aware `Auth` interface used for managing users, configuring SAML/OIDC providers,
	* generating email links for password reset, email verification, etc for specific tenants.
	*
	* Multi-tenancy support requires Google Cloud's Identity Platform
	* (GCIP). To learn more about GCIP, including pricing and features,
	* see the {@link https://cloud.google.com/identity-platform | GCIP documentation}.
	*
	* Each tenant contains its own identity providers, settings and sets of users.
	* Using `TenantAwareAuth`, users for a specific tenant and corresponding OIDC/SAML
	* configurations can also be managed, ID tokens for users signed in to a specific tenant
	* can be verified, and email action links can also be generated for users belonging to the
	* tenant.
	*
	* `TenantAwareAuth` instances for a specific `tenantId` can be instantiated by calling
	* {@link TenantManager.authForTenant}.
	*/
	var TenantAwareAuth = class extends base_auth_1.BaseAuth {
		/**
		* The TenantAwareAuth class constructor.
		*
		* @param app - The app that created this tenant.
		* @param tenantId - The corresponding tenant ID.
		* @param emHost - Optional emulator host captured at init time.
		* @constructor
		* @internal
		*/
		constructor(app, tenantId, emHost) {
			const emIsSet = emHost !== void 0;
			super(app, new auth_api_request_1.TenantAwareAuthRequestHandler(app, tenantId, emHost), (0, base_auth_1.createFirebaseTokenGenerator)(app, tenantId, emIsSet ? !!emHost : void 0));
			utils.addReadonlyGetter(this, "tenantId", tenantId);
		}
		/**
		* {@inheritdoc BaseAuth.verifyIdToken}
		*/
		verifyIdToken(idToken, checkRevoked = false) {
			return super.verifyIdToken(idToken, checkRevoked).then((decodedClaims) => {
				if (decodedClaims.firebase.tenant !== this.tenantId) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.MISMATCHING_TENANT_ID);
				return decodedClaims;
			});
		}
		/**
		* {@inheritdoc BaseAuth.createSessionCookie}
		*/
		createSessionCookie(idToken, sessionCookieOptions) {
			if (!validator.isNonEmptyString(idToken)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_ID_TOKEN));
			if (!validator.isNonNullObject(sessionCookieOptions) || !validator.isNumber(sessionCookieOptions.expiresIn)) return Promise.reject(new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_SESSION_COOKIE_DURATION));
			return this.verifyIdToken(idToken).then(() => {
				return super.createSessionCookie(idToken, sessionCookieOptions);
			});
		}
		/**
		* {@inheritdoc BaseAuth.verifySessionCookie}
		*/
		verifySessionCookie(sessionCookie, checkRevoked = false) {
			return super.verifySessionCookie(sessionCookie, checkRevoked).then((decodedClaims) => {
				if (decodedClaims.firebase.tenant !== this.tenantId) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.MISMATCHING_TENANT_ID);
				return decodedClaims;
			});
		}
	};
	exports.TenantAwareAuth = TenantAwareAuth;
	/**
	* Defines the tenant manager used to help manage tenant related operations.
	* This includes:
	* <ul>
	* <li>The ability to create, update, list, get and delete tenants for the underlying
	*     project.</li>
	* <li>Getting a `TenantAwareAuth` instance for running Auth related operations
	*     (user management, provider configuration management, token verification,
	*     email link generation, etc) in the context of a specified tenant.</li>
	* </ul>
	*/
	var TenantManager = class {
		/**
		* Initializes a TenantManager instance for a specified FirebaseApp.
		*
		* @param app - The app for this TenantManager instance.
		*
		* @constructor
		* @internal
		*/
		constructor(app) {
			this.app = app;
			this.authRequestHandler = new auth_api_request_1.AuthRequestHandler(app);
			this.emulatorHost = this.authRequestHandler.emulatorHostValue;
			this.tenantsMap = {};
		}
		/**
		* Returns a `TenantAwareAuth` instance bound to the given tenant ID.
		*
		* @param tenantId - The tenant ID whose `TenantAwareAuth` instance is to be returned.
		*
		* @returns The `TenantAwareAuth` instance corresponding to this tenant identifier.
		*/
		authForTenant(tenantId) {
			if (!validator.isNonEmptyString(tenantId)) throw new error_1.FirebaseAuthError(error_1.authClientErrorCode.INVALID_TENANT_ID);
			if (typeof this.tenantsMap[tenantId] === "undefined") this.tenantsMap[tenantId] = new TenantAwareAuth(this.app, tenantId, this.emulatorHost ?? null);
			return this.tenantsMap[tenantId];
		}
		/**
		* Gets the tenant configuration for the tenant corresponding to a given `tenantId`.
		*
		* @param tenantId - The tenant identifier corresponding to the tenant whose data to fetch.
		*
		* @returns A promise fulfilled with the tenant configuration to the provided `tenantId`.
		*/
		getTenant(tenantId) {
			return this.authRequestHandler.getTenant(tenantId).then((response) => {
				return new tenant_1.Tenant(response);
			});
		}
		/**
		* Retrieves a list of tenants (single batch only) with a size of `maxResults`
		* starting from the offset as specified by `pageToken`. This is used to
		* retrieve all the tenants of a specified project in batches.
		*
		* @param maxResults - The page size, 1000 if undefined. This is also
		*   the maximum allowed limit.
		* @param pageToken - The next page token. If not specified, returns
		*   tenants starting without any offset.
		*
		* @returns A promise that resolves with
		*   a batch of downloaded tenants and the next page token.
		*/
		listTenants(maxResults, pageToken) {
			return this.authRequestHandler.listTenants(maxResults, pageToken).then((response) => {
				const tenants = [];
				response.tenants.forEach((tenantResponse) => {
					tenants.push(new tenant_1.Tenant(tenantResponse));
				});
				const result = {
					tenants,
					pageToken: response.nextPageToken
				};
				if (typeof result.pageToken === "undefined") delete result.pageToken;
				return result;
			});
		}
		/**
		* Deletes an existing tenant.
		*
		* @param tenantId - The `tenantId` corresponding to the tenant to delete.
		*
		* @returns An empty promise fulfilled once the tenant has been deleted.
		*/
		deleteTenant(tenantId) {
			return this.authRequestHandler.deleteTenant(tenantId);
		}
		/**
		* Creates a new tenant.
		* When creating new tenants, tenants that use separate billing and quota will require their
		* own project and must be defined as `full_service`.
		*
		* @param tenantOptions - The properties to set on the new tenant configuration to be created.
		*
		* @returns A promise fulfilled with the tenant configuration corresponding to the newly
		*   created tenant.
		*/
		createTenant(tenantOptions) {
			return this.authRequestHandler.createTenant(tenantOptions).then((response) => {
				return new tenant_1.Tenant(response);
			});
		}
		/**
		* Updates an existing tenant configuration.
		*
		* @param tenantId - The `tenantId` corresponding to the tenant to delete.
		* @param tenantOptions - The properties to update on the provided tenant.
		*
		* @returns A promise fulfilled with the update tenant data.
		*/
		updateTenant(tenantId, tenantOptions) {
			return this.authRequestHandler.updateTenant(tenantId, tenantOptions).then((response) => {
				return new tenant_1.Tenant(response);
			});
		}
	};
	exports.TenantManager = TenantManager;
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/project-config-manager.js
/*! firebase-admin v14.2.0 */
var require_project_config_manager = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.ProjectConfigManager = void 0;
	var project_config_1 = require_project_config();
	var auth_api_request_1 = require_auth_api_request();
	/**
	* Manages (gets and updates) the current project config.
	*/
	var ProjectConfigManager = class {
		/**
		* Initializes a ProjectConfigManager instance for a specified FirebaseApp.
		*
		* @param app - The app for this ProjectConfigManager instance.
		*
		* @constructor
		* @internal
		*/
		constructor(app) {
			this.authRequestHandler = new auth_api_request_1.AuthRequestHandler(app);
		}
		/**
		* Get the project configuration.
		*
		* @returns A promise fulfilled with the project configuration.
		*/
		getProjectConfig() {
			return this.authRequestHandler.getProjectConfig().then((response) => {
				return new project_config_1.ProjectConfig(response);
			});
		}
		/**
		* Updates an existing project configuration.
		*
		* @param projectConfigOptions - The properties to update on the project.
		*
		* @returns A promise fulfilled with the updated project config.
		*/
		updateProjectConfig(projectConfigOptions) {
			return this.authRequestHandler.updateProjectConfig(projectConfigOptions).then((response) => {
				return new project_config_1.ProjectConfig(response);
			});
		}
	};
	exports.ProjectConfigManager = ProjectConfigManager;
}));
//#endregion
//#region node_modules/firebase-admin/lib/auth/auth.js
/*! firebase-admin v14.2.0 */
var require_auth$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2017 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.Auth = void 0;
	var auth_api_request_1 = require_auth_api_request();
	var tenant_manager_1 = require_tenant_manager();
	var base_auth_1 = require_base_auth();
	var project_config_manager_1 = require_project_config_manager();
	/**
	* Auth service bound to the provided app.
	* An Auth instance can have multiple tenants.
	*/
	var Auth = class extends base_auth_1.BaseAuth {
		/**
		* @param app - The app for this Auth service.
		* @constructor
		* @internal
		*/
		constructor(app) {
			super(app, new auth_api_request_1.AuthRequestHandler(app));
			this.app_ = app;
			this.tenantManager_ = new tenant_manager_1.TenantManager(app);
			this.projectConfigManager_ = new project_config_manager_1.ProjectConfigManager(app);
		}
		/**
		* Returns the app associated with this Auth instance.
		*
		* @returns The app associated with this Auth instance.
		*/
		get app() {
			return this.app_;
		}
		/**
		* Returns the tenant manager instance associated with the current project.
		*
		* @returns The tenant manager instance associated with the current project.
		*/
		tenantManager() {
			return this.tenantManager_;
		}
		/**
		* Returns the project config manager instance associated with the current project.
		*
		* @returns The project config manager instance associated with the current project.
		*/
		projectConfigManager() {
			return this.projectConfigManager_;
		}
	};
	exports.Auth = Auth;
}));
/*! firebase-admin v14.2.0 */
/*!
* Copyright 2020 Google LLC
*
* Licensed under the Apache License, Version 2.0 (the "License");
* you may not use this file except in compliance with the License.
* You may obtain a copy of the License at
*
*   http://www.apache.org/licenses/LICENSE-2.0
*
* Unless required by applicable law or agreed to in writing, software
* distributed under the License is distributed on an "AS IS" BASIS,
* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
* See the License for the specific language governing permissions and
* limitations under the License.
*/
//#endregion
//#region node_modules/firebase-admin/lib/esm/auth/index.js
var import_auth = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.AuthErrorCode = exports.FirebaseAuthError = exports.UserRecord = exports.UserMetadata = exports.UserInfo = exports.PhoneMultiFactorInfo = exports.MultiFactorSettings = exports.MultiFactorInfo = exports.ProjectConfigManager = exports.ProjectConfig = exports.TenantManager = exports.TenantAwareAuth = exports.Tenant = exports.BaseAuth = exports.Auth = void 0;
	exports.getAuth = getAuth;
	/**
	* Firebase Authentication.
	*
	* @packageDocumentation
	*/
	var index_1 = require_app();
	var auth_1 = require_auth$1();
	/**
	* Gets the {@link Auth} service for the default app or a
	* given app.
	*
	* `getAuth()` can be called with no arguments to access the default app's
	* {@link Auth} service or as `getAuth(app)` to access the
	* {@link Auth} service associated with a specific app.
	*
	* @example
	* ```javascript
	* // Get the Auth service for the default app
	* const defaultAuth = getAuth();
	* ```
	*
	* @example
	* ```javascript
	* // Get the Auth service for a given app
	* const otherAuth = getAuth(otherApp);
	* ```
	*
	*/
	function getAuth(app) {
		if (typeof app === "undefined") app = (0, index_1.getApp)();
		return app.getOrInitService("auth", (app) => new auth_1.Auth(app));
	}
	var auth_2 = require_auth$1();
	Object.defineProperty(exports, "Auth", {
		enumerable: true,
		get: function() {
			return auth_2.Auth;
		}
	});
	var base_auth_1 = require_base_auth();
	Object.defineProperty(exports, "BaseAuth", {
		enumerable: true,
		get: function() {
			return base_auth_1.BaseAuth;
		}
	});
	var tenant_1 = require_tenant();
	Object.defineProperty(exports, "Tenant", {
		enumerable: true,
		get: function() {
			return tenant_1.Tenant;
		}
	});
	var tenant_manager_1 = require_tenant_manager();
	Object.defineProperty(exports, "TenantAwareAuth", {
		enumerable: true,
		get: function() {
			return tenant_manager_1.TenantAwareAuth;
		}
	});
	Object.defineProperty(exports, "TenantManager", {
		enumerable: true,
		get: function() {
			return tenant_manager_1.TenantManager;
		}
	});
	var project_config_1 = require_project_config();
	Object.defineProperty(exports, "ProjectConfig", {
		enumerable: true,
		get: function() {
			return project_config_1.ProjectConfig;
		}
	});
	var project_config_manager_1 = require_project_config_manager();
	Object.defineProperty(exports, "ProjectConfigManager", {
		enumerable: true,
		get: function() {
			return project_config_manager_1.ProjectConfigManager;
		}
	});
	var user_record_1 = require_user_record();
	Object.defineProperty(exports, "MultiFactorInfo", {
		enumerable: true,
		get: function() {
			return user_record_1.MultiFactorInfo;
		}
	});
	Object.defineProperty(exports, "MultiFactorSettings", {
		enumerable: true,
		get: function() {
			return user_record_1.MultiFactorSettings;
		}
	});
	Object.defineProperty(exports, "PhoneMultiFactorInfo", {
		enumerable: true,
		get: function() {
			return user_record_1.PhoneMultiFactorInfo;
		}
	});
	Object.defineProperty(exports, "UserInfo", {
		enumerable: true,
		get: function() {
			return user_record_1.UserInfo;
		}
	});
	Object.defineProperty(exports, "UserMetadata", {
		enumerable: true,
		get: function() {
			return user_record_1.UserMetadata;
		}
	});
	Object.defineProperty(exports, "UserRecord", {
		enumerable: true,
		get: function() {
			return user_record_1.UserRecord;
		}
	});
	var error_1 = require_error$1();
	Object.defineProperty(exports, "FirebaseAuthError", {
		enumerable: true,
		get: function() {
			return error_1.FirebaseAuthError;
		}
	});
	Object.defineProperty(exports, "AuthErrorCode", {
		enumerable: true,
		get: function() {
			return error_1.AuthErrorCode;
		}
	});
})))());
import_auth.Auth;
import_auth.AuthErrorCode;
import_auth.BaseAuth;
import_auth.FirebaseAuthError;
import_auth.MultiFactorInfo;
import_auth.MultiFactorSettings;
import_auth.PhoneMultiFactorInfo;
import_auth.ProjectConfig;
import_auth.ProjectConfigManager;
import_auth.Tenant;
import_auth.TenantAwareAuth;
import_auth.TenantManager;
import_auth.UserInfo;
import_auth.UserMetadata;
import_auth.UserRecord;
var getAuth = import_auth.getAuth;
//#endregion
//#region node_modules/firebase-admin/lib/storage/error.js
/*! firebase-admin v14.2.0 */
var require_error = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* Copyright 2026 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.FirebaseStorageError = exports.StorageErrorCode = void 0;
	var error_1 = require_error$4();
	/**
	* The constant mapping for valid Storage client error codes.
	*/
	exports.StorageErrorCode = {
		INVALID_ARGUMENT: "invalid-argument",
		INVALID_EMULATOR_HOST: "invalid-emulator-host",
		MISSING_DEPENDENCIES: "missing-dependencies",
		INVALID_CREDENTIAL: "invalid-credential",
		NO_DOWNLOAD_TOKEN: "no-download-token"
	};
	/**
	* Firebase Storage error code structure. This extends `FirebaseError`.
	*/
	var FirebaseStorageError = class extends error_1.FirebaseError {
		/**
		* @param info - The error code info.
		* @param message - The error message. If provided, this will override the default message.
		*/
		constructor(info, message) {
			super({
				code: `storage/${info.code}`,
				message: message || info.message,
				httpResponse: info.httpResponse,
				cause: info.cause
			});
			/** @internal */
			this.codePrefix = "storage";
		}
	};
	exports.FirebaseStorageError = FirebaseStorageError;
}));
//#endregion
//#region node_modules/firebase-admin/lib/storage/storage.js
/*! firebase-admin v14.2.0 */
var require_storage$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	/*!
	* @license
	* Copyright 2017 Google LLC
	*
	* Licensed under the Apache License, Version 2.0 (the "License");
	* you may not use this file except in compliance with the License.
	* You may obtain a copy of the License at
	*
	*   http://www.apache.org/licenses/LICENSE-2.0
	*
	* Unless required by applicable law or agreed to in writing, software
	* distributed under the License is distributed on an "AS IS" BASIS,
	* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
	* See the License for the specific language governing permissions and
	* limitations under the License.
	*/
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.Storage = void 0;
	var error_1 = require_error();
	var credential_internal_1 = require_credential_internal();
	var utils = require_utils$2();
	var validator = require_validator();
	/**
	* The default `Storage` service if no
	* app is provided or the `Storage` service associated with the provided
	* app.
	*/
	var Storage = class {
		/**
		* @param app - The app for this Storage service.
		* @constructor
		* @internal
		*/
		constructor(app) {
			if (!validator.isNonNullObject(app) || !("options" in app)) throw new error_1.FirebaseStorageError({
				code: "invalid-argument",
				message: "First argument passed to admin.storage() must be a valid Firebase app instance."
			});
			if (!process.env.STORAGE_EMULATOR_HOST && process.env.FIREBASE_STORAGE_EMULATOR_HOST) {
				if (process.env.FIREBASE_STORAGE_EMULATOR_HOST.match(/https?:\/\//)) throw new error_1.FirebaseStorageError({
					code: "invalid-emulator-host",
					message: "FIREBASE_STORAGE_EMULATOR_HOST should not contain a protocol (http or https)."
				});
				process.env.STORAGE_EMULATOR_HOST = `http://${process.env.FIREBASE_STORAGE_EMULATOR_HOST}`;
			}
			let storage;
			try {
				storage = require_src$4().Storage;
			} catch (err) {
				throw new error_1.FirebaseStorageError({
					code: "missing-dependencies",
					message: `Failed to import the Cloud Storage client library for Node.js. Make sure to install the "@google-cloud/storage" npm package. Original error: ${err}`
				});
			}
			const projectId = utils.getExplicitProjectId(app);
			const credential = app.options.credential;
			if (credential instanceof credential_internal_1.ServiceAccountCredential) this.storageClient = new storage({
				projectId,
				credentials: {
					private_key: credential.privateKey,
					client_email: credential.clientEmail
				}
			});
			else if ((0, credential_internal_1.isApplicationDefault)(app.options.credential)) this.storageClient = new storage();
			else throw new error_1.FirebaseStorageError({
				code: "invalid-credential",
				message: "Failed to initialize Google Cloud Storage client with the available credential. Must initialize the SDK with a certificate credential or application default credentials to use Cloud Storage API."
			});
			this.appInternal = app;
		}
		/**
		* Gets a reference to a Cloud Storage bucket.
		*
		* @param name - Optional name of the bucket to be retrieved. If name is not specified,
		* retrieves a reference to the default bucket.
		* @returns A {@link https://cloud.google.com/nodejs/docs/reference/storage/latest/Bucket | Bucket}
		* instance as defined in the `@google-cloud/storage` package.
		*/
		bucket(name) {
			const bucketName = typeof name !== "undefined" ? name : this.appInternal.options.storageBucket;
			if (validator.isNonEmptyString(bucketName)) return this.storageClient.bucket(bucketName);
			throw new error_1.FirebaseStorageError({
				code: "invalid-argument",
				message: "Bucket name not specified or invalid. Specify a valid bucket name via the storageBucket option when initializing the app, or specify the bucket name explicitly when calling the getBucket() method."
			});
		}
		/**
		* Optional app whose `Storage` service to
		* return. If not provided, the default `Storage` service will be returned.
		*/
		get app() {
			return this.appInternal;
		}
	};
	exports.Storage = Storage;
}));
//#endregion
//#region node_modules/firebase-admin/lib/storage/utils.js
/*! firebase-admin v14.2.0 */
var require_utils = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.getFirebaseMetadata = getFirebaseMetadata;
	function getFirebaseMetadata(endpoint, file) {
		const uri = `${endpoint}/b/${file.bucket.name}/o/${encodeURIComponent(file.name)}`;
		return new Promise((resolve, reject) => {
			file.storage.makeAuthenticatedRequest({
				method: "GET",
				uri
			}, (err, body) => {
				if (err) reject(err);
				else resolve(body);
			});
		});
	}
}));
/*! firebase-admin v14.2.0 */
/*!
* Copyright 2020 Google LLC
*
* Licensed under the Apache License, Version 2.0 (the "License");
* you may not use this file except in compliance with the License.
* You may obtain a copy of the License at
*
*   http://www.apache.org/licenses/LICENSE-2.0
*
* Unless required by applicable law or agreed to in writing, software
* distributed under the License is distributed on an "AS IS" BASIS,
* WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
* See the License for the specific language governing permissions and
* limitations under the License.
*/
//#endregion
//#region node_modules/firebase-admin/lib/esm/storage/index.js
var import_storage = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.StorageErrorCode = exports.FirebaseStorageError = exports.Storage = void 0;
	exports.getStorage = getStorage;
	exports.getDownloadURL = getDownloadURL;
	var app_1 = require_app();
	var storage_1 = require_storage$1();
	var error_1 = require_error();
	var utils_1 = require_utils();
	var storage_2 = require_storage$1();
	Object.defineProperty(exports, "Storage", {
		enumerable: true,
		get: function() {
			return storage_2.Storage;
		}
	});
	/**
	* Gets the {@link Storage} service for the default app or a given app.
	*
	* `getStorage()` can be called with no arguments to access the default
	* app's `Storage` service or as `getStorage(app)` to access the
	* `Storage` service associated with a specific app.
	*
	* @example
	* ```javascript
	* // Get the Storage service for the default app
	* const defaultStorage = getStorage();
	* ```
	*
	* @example
	* ```javascript
	* // Get the Storage service for a given app
	* const otherStorage = getStorage(otherApp);
	* ```
	*/
	function getStorage(app) {
		if (typeof app === "undefined") app = (0, app_1.getApp)();
		return app.getOrInitService("storage", (app) => new storage_1.Storage(app));
	}
	/**
	* Gets the download URL for the given {@link https://cloud.google.com/nodejs/docs/reference/storage/latest/storage/file | File}.
	*
	* @example
	* ```javascript
	* // Get the downloadUrl for a given file ref
	* const storage = getStorage();
	* const myRef = ref(storage, 'images/mountains.jpg');
	* const downloadUrl = await getDownloadURL(myRef);
	* ```
	*/
	async function getDownloadURL(file) {
		const endpoint = (process.env.STORAGE_EMULATOR_HOST || "https://firebasestorage.googleapis.com") + "/v0";
		const { downloadTokens } = await (0, utils_1.getFirebaseMetadata)(endpoint, file);
		if (!downloadTokens) throw new error_1.FirebaseStorageError({
			code: "no-download-token",
			message: "No download token available. Please create one in the Firebase Console."
		});
		const [token] = downloadTokens.split(",");
		return `${endpoint}/b/${file.bucket.name}/o/${encodeURIComponent(file.name)}?alt=media&token=${token}`;
	}
	var error_2 = require_error();
	Object.defineProperty(exports, "FirebaseStorageError", {
		enumerable: true,
		get: function() {
			return error_2.FirebaseStorageError;
		}
	});
	Object.defineProperty(exports, "StorageErrorCode", {
		enumerable: true,
		get: function() {
			return error_2.StorageErrorCode;
		}
	});
})))());
import_storage.FirebaseStorageError;
import_storage.Storage;
import_storage.StorageErrorCode;
import_storage.getDownloadURL;
var getStorage = import_storage.getStorage;
//#endregion
export { getApps as a, cert as i, getAuth as n, initializeApp as o, getFirestore as r, getStorage as t };
