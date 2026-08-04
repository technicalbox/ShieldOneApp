import { S as getModularInstance, T as isCloudWorkstation, a as getApp, i as _registerComponent, j as pingServer, n as _getProvider, r as _isFirebaseServerApp, s as registerVersion, u as Component, x as getDefaultEmulatorHostnameAndPort } from "./@firebase/app+[...].mjs";
//#region node_modules/@firebase/functions/dist/esm/index.esm.js
/**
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
/**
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
/**
* Type constant for Firebase Functions.
*/
var FUNCTIONS_TYPE = "functions";
/**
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
/**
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
/**
* Helper class to get metadata that should be included with a function call.
* @internal
*/
var ContextProvider = class {
	constructor(app, authProvider, messagingProvider, appCheckProvider) {
		this.app = app;
		this.auth = null;
		this.messaging = null;
		this.appCheck = null;
		this.serverAppAppCheckToken = null;
		if (_isFirebaseServerApp(app) && app.settings.appCheckToken) this.serverAppAppCheckToken = app.settings.appCheckToken;
		this.auth = authProvider.getImmediate({ optional: true });
		this.messaging = messagingProvider.getImmediate({ optional: true });
		if (!this.auth) authProvider.get().then((auth) => this.auth = auth, () => {});
		if (!this.messaging) messagingProvider.get().then((messaging) => this.messaging = messaging, () => {});
		if (!this.appCheck) appCheckProvider?.get().then((appCheck) => this.appCheck = appCheck, () => {});
	}
	async getAuthToken() {
		if (!this.auth) return;
		try {
			return (await this.auth.getToken())?.accessToken;
		} catch (e) {
			return;
		}
	}
	async getMessagingToken() {
		if (!this.messaging || !("Notification" in self) || Notification.permission !== "granted") return;
		try {
			return await this.messaging.getToken();
		} catch (e) {
			return;
		}
	}
	async getAppCheckToken(limitedUseAppCheckTokens) {
		if (this.serverAppAppCheckToken) return this.serverAppAppCheckToken;
		if (this.appCheck) {
			const result = limitedUseAppCheckTokens ? await this.appCheck.getLimitedUseToken() : await this.appCheck.getToken();
			if (result.error) return null;
			return result.token;
		}
		return null;
	}
	async getContext(limitedUseAppCheckTokens) {
		return {
			authToken: await this.getAuthToken(),
			messagingToken: await this.getMessagingToken(),
			appCheckToken: await this.getAppCheckToken(limitedUseAppCheckTokens)
		};
	}
};
/**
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
var DEFAULT_REGION = "us-central1";
/**
* The main class for the Firebase Functions SDK.
* @internal
*/
var FunctionsService = class {
	/**
	* Creates a new Functions service for the given app.
	* @param app - The FirebaseApp to use.
	*/
	constructor(app, authProvider, messagingProvider, appCheckProvider, regionOrCustomDomain = DEFAULT_REGION, fetchImpl = (...args) => fetch(...args)) {
		this.app = app;
		this.fetchImpl = fetchImpl;
		this.emulatorOrigin = null;
		this.contextProvider = new ContextProvider(app, authProvider, messagingProvider, appCheckProvider);
		this.cancelAllRequests = new Promise((resolve) => {
			this.deleteService = () => {
				return Promise.resolve(resolve());
			};
		});
		try {
			const url = new URL(regionOrCustomDomain);
			this.customDomain = url.origin + (url.pathname === "/" ? "" : url.pathname);
			this.region = DEFAULT_REGION;
		} catch (e) {
			this.customDomain = null;
			this.region = regionOrCustomDomain;
		}
	}
	_delete() {
		return this.deleteService();
	}
	/**
	* Returns the URL for a callable with the given name.
	* @param name - The name of the callable.
	* @internal
	*/
	_url(name) {
		const projectId = this.app.options.projectId;
		if (this.emulatorOrigin !== null) return `${this.emulatorOrigin}/${projectId}/${this.region}/${name}`;
		if (this.customDomain !== null) return `${this.customDomain}/${name}`;
		return `https://${this.region}-${projectId}.cloudfunctions.net/${name}`;
	}
};
/**
* Modify this instance to communicate with the Cloud Functions emulator.
*
* Note: this must be called before this instance has been used to do any operations.
*
* @param host The emulator host (ex: localhost)
* @param port The emulator port (ex: 5001)
* @public
*/
function connectFunctionsEmulator$1(functionsInstance, host, port) {
	const useSsl = isCloudWorkstation(host);
	functionsInstance.emulatorOrigin = `http${useSsl ? "s" : ""}://${host}:${port}`;
	if (useSsl) pingServer(functionsInstance.emulatorOrigin + "/backends");
}
var name = "@firebase/functions";
var version = "0.13.6";
/**
* @license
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
var AUTH_INTERNAL_NAME = "auth-internal";
var APP_CHECK_INTERNAL_NAME = "app-check-internal";
var MESSAGING_INTERNAL_NAME = "messaging-internal";
function registerFunctions(variant) {
	const factory = (container, { instanceIdentifier: regionOrCustomDomain }) => {
		return new FunctionsService(container.getProvider("app").getImmediate(), container.getProvider(AUTH_INTERNAL_NAME), container.getProvider(MESSAGING_INTERNAL_NAME), container.getProvider(APP_CHECK_INTERNAL_NAME), regionOrCustomDomain);
	};
	_registerComponent(new Component(FUNCTIONS_TYPE, factory, "PUBLIC").setMultipleInstances(true));
	registerVersion(name, version, variant);
	registerVersion(name, version, "esm2020");
}
/**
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
/**
* Returns a {@link Functions} instance for the given app.
* @param app - The {@link @firebase/app#FirebaseApp} to use.
* @param regionOrCustomDomain - one of:
*   a) The region the callable functions are located in (ex: us-central1)
*   b) A custom domain hosting the callable functions (ex: https://mydomain.com)
* @public
*/
function getFunctions(app = getApp(), regionOrCustomDomain = DEFAULT_REGION) {
	const functionsInstance = _getProvider(getModularInstance(app), FUNCTIONS_TYPE).getImmediate({ identifier: regionOrCustomDomain });
	const emulator = getDefaultEmulatorHostnameAndPort("functions");
	if (emulator) connectFunctionsEmulator(functionsInstance, ...emulator);
	return functionsInstance;
}
/**
* Modify this instance to communicate with the Cloud Functions emulator.
*
* Note: this must be called before this instance has been used to do any operations.
*
* @param host - The emulator host (ex: localhost)
* @param port - The emulator port (ex: 5001)
* @public
*/
function connectFunctionsEmulator(functionsInstance, host, port) {
	connectFunctionsEmulator$1(getModularInstance(functionsInstance), host, port);
}
/**
* Cloud Functions for Firebase
*
* @packageDocumentation
*/
/**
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
registerFunctions();
//#endregion
export { getFunctions as n, connectFunctionsEmulator as t };
