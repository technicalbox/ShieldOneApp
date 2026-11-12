//#region node_modules/@capacitor/core/dist/index.js
/*! Capacitor: https://capacitorjs.com/ - MIT License */
var ExceptionCode;
(function(ExceptionCode) {
	/**
	* API is not implemented.
	*
	* This usually means the API can't be used because it is not implemented for
	* the current platform.
	*/
	ExceptionCode["Unimplemented"] = "UNIMPLEMENTED";
	/**
	* API is not available.
	*
	* This means the API can't be used right now because:
	*   - it is currently missing a prerequisite, such as network connectivity
	*   - it requires a particular platform or browser version
	*/
	ExceptionCode["Unavailable"] = "UNAVAILABLE";
})(ExceptionCode || (ExceptionCode = {}));
var CapacitorException = class extends Error {
	constructor(message, code, data) {
		super(message);
		this.message = message;
		this.code = code;
		this.data = data;
	}
};
var getPlatformId = (win) => {
	var _a, _b;
	if (win === null || win === void 0 ? void 0 : win.androidBridge) return "android";
	else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) return "ios";
	else return "web";
};
var createCapacitor = (win) => {
	const capCustomPlatform = win.CapacitorCustomPlatform || null;
	const cap = win.Capacitor || {};
	const Plugins = cap.Plugins = cap.Plugins || {};
	const getPlatform = () => {
		return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
	};
	const isNativePlatform = () => getPlatform() !== "web";
	const isPluginAvailable = (pluginName) => {
		const plugin = registeredPlugins.get(pluginName);
		if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) return true;
		if (getPluginHeader(pluginName)) return true;
		return false;
	};
	const getPluginHeader = (pluginName) => {
		var _a;
		return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
	};
	const handleError = (err) => win.console.error(err);
	const registeredPlugins = /* @__PURE__ */ new Map();
	const registerPlugin = (pluginName, jsImplementations = {}) => {
		const registeredPlugin = registeredPlugins.get(pluginName);
		if (registeredPlugin) {
			console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
			return registeredPlugin.proxy;
		}
		const platform = getPlatform();
		const pluginHeader = getPluginHeader(pluginName);
		let jsImplementation;
		const loadPluginImplementation = async () => {
			if (!jsImplementation && platform in jsImplementations) jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
			else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
			return jsImplementation;
		};
		const createPluginMethod = (impl, prop) => {
			var _a, _b;
			if (pluginHeader) {
				const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
				if (methodHeader) if (methodHeader.rtype === "promise") return (options) => cap.nativePromise(pluginName, prop.toString(), options);
				else return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
				else if (impl) return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
			} else if (impl) return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
			else throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
		};
		const createPluginMethodWrapper = (prop) => {
			let remove;
			const wrapper = (...args) => {
				const p = loadPluginImplementation().then((impl) => {
					const fn = createPluginMethod(impl, prop);
					if (fn) {
						const p = fn(...args);
						remove = p === null || p === void 0 ? void 0 : p.remove;
						return p;
					} else throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
				});
				if (prop === "addListener") p.remove = async () => remove();
				return p;
			};
			wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
			Object.defineProperty(wrapper, "name", {
				value: prop,
				writable: false,
				configurable: false
			});
			return wrapper;
		};
		const addListener = createPluginMethodWrapper("addListener");
		const removeListener = createPluginMethodWrapper("removeListener");
		const addListenerNative = (eventName, callback) => {
			const call = addListener({ eventName }, callback);
			const remove = async () => {
				const callbackId = await call;
				removeListener({
					eventName,
					callbackId
				}, callback);
			};
			const p = new Promise((resolve) => call.then(() => resolve({ remove })));
			p.remove = async () => {
				console.warn(`Using addListener() without 'await' is deprecated.`);
				await remove();
			};
			return p;
		};
		const proxy = new Proxy({}, { get(_, prop) {
			switch (prop) {
				case "$$typeof": return;
				case "toJSON": return () => ({});
				case "addListener": return pluginHeader ? addListenerNative : addListener;
				case "removeListener": return removeListener;
				default: return createPluginMethodWrapper(prop);
			}
		} });
		Plugins[pluginName] = proxy;
		registeredPlugins.set(pluginName, {
			name: pluginName,
			proxy,
			platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
		});
		return proxy;
	};
	if (!cap.convertFileSrc) cap.convertFileSrc = (filePath) => filePath;
	cap.getPlatform = getPlatform;
	cap.handleError = handleError;
	cap.isNativePlatform = isNativePlatform;
	cap.isPluginAvailable = isPluginAvailable;
	cap.registerPlugin = registerPlugin;
	cap.Exception = CapacitorException;
	cap.DEBUG = !!cap.DEBUG;
	cap.isLoggingEnabled = !!cap.isLoggingEnabled;
	return cap;
};
var initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
var Capacitor = /*#__PURE__*/ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
var registerPlugin = Capacitor.registerPlugin;
/**
* Base class web plugins should extend.
*/
var WebPlugin = class {
	constructor() {
		this.listeners = {};
		this.retainedEventArguments = {};
		this.windowListeners = {};
	}
	addListener(eventName, listenerFunc) {
		let firstListener = false;
		if (!this.listeners[eventName]) {
			this.listeners[eventName] = [];
			firstListener = true;
		}
		this.listeners[eventName].push(listenerFunc);
		const windowListener = this.windowListeners[eventName];
		if (windowListener && !windowListener.registered) this.addWindowListener(windowListener);
		if (firstListener) this.sendRetainedArgumentsForEvent(eventName);
		const remove = async () => this.removeListener(eventName, listenerFunc);
		return Promise.resolve({ remove });
	}
	async removeAllListeners() {
		this.listeners = {};
		for (const listener in this.windowListeners) this.removeWindowListener(this.windowListeners[listener]);
		this.windowListeners = {};
	}
	notifyListeners(eventName, data, retainUntilConsumed) {
		const listeners = this.listeners[eventName];
		if (!listeners) {
			if (retainUntilConsumed) {
				let args = this.retainedEventArguments[eventName];
				if (!args) args = [];
				args.push(data);
				this.retainedEventArguments[eventName] = args;
			}
			return;
		}
		listeners.forEach((listener) => listener(data));
	}
	hasListeners(eventName) {
		var _a;
		return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
	}
	registerWindowListener(windowEventName, pluginEventName) {
		this.windowListeners[pluginEventName] = {
			registered: false,
			windowEventName,
			pluginEventName,
			handler: (event) => {
				this.notifyListeners(pluginEventName, event);
			}
		};
	}
	unimplemented(msg = "not implemented") {
		return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
	}
	unavailable(msg = "not available") {
		return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
	}
	async removeListener(eventName, listenerFunc) {
		const listeners = this.listeners[eventName];
		if (!listeners) return;
		const index = listeners.indexOf(listenerFunc);
		if (index !== -1) this.listeners[eventName].splice(index, 1);
		if (!this.listeners[eventName].length) this.removeWindowListener(this.windowListeners[eventName]);
	}
	addWindowListener(handle) {
		window.addEventListener(handle.windowEventName, handle.handler);
		handle.registered = true;
	}
	removeWindowListener(handle) {
		if (!handle) return;
		window.removeEventListener(handle.windowEventName, handle.handler);
		handle.registered = false;
	}
	sendRetainedArgumentsForEvent(eventName) {
		const args = this.retainedEventArguments[eventName];
		if (!args) return;
		delete this.retainedEventArguments[eventName];
		args.forEach((arg) => {
			this.notifyListeners(eventName, arg);
		});
	}
};
/******** END WEB VIEW PLUGIN ********/
/******** COOKIES PLUGIN ********/
/**
* Safely web encode a string value (inspired by js-cookie)
* @param str The string value to encode
*/
var encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
/**
* Safely web decode a string value (inspired by js-cookie)
* @param str The string value to decode
*/
var decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
var CapacitorCookiesPluginWeb = class extends WebPlugin {
	async getCookies() {
		const cookies = document.cookie;
		const cookieMap = {};
		cookies.split(";").forEach((cookie) => {
			if (cookie.length <= 0) return;
			let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
			key = decode(key).trim();
			value = decode(value).trim();
			cookieMap[key] = value;
		});
		return cookieMap;
	}
	async setCookie(options) {
		try {
			const encodedKey = encode(options.key);
			const encodedValue = encode(options.value);
			const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
			const path = (options.path || "/").replace("path=", "");
			const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
			document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async deleteCookie(options) {
		try {
			document.cookie = `${options.key}=; Max-Age=0`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearCookies() {
		try {
			const cookies = document.cookie.split(";") || [];
			for (const cookie of cookies) document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearAllCookies() {
		try {
			await this.clearCookies();
		} catch (error) {
			return Promise.reject(error);
		}
	}
};
registerPlugin("CapacitorCookies", { web: () => new CapacitorCookiesPluginWeb() });
/**
* Read in a Blob value and return it as a base64 string
* @param blob The blob value to convert to a base64 string
*/
var readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
	const reader = new FileReader();
	reader.onload = () => {
		const base64String = reader.result;
		resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
	};
	reader.onerror = (error) => reject(error);
	reader.readAsDataURL(blob);
});
/**
* Normalize an HttpHeaders map by lowercasing all of the values
* @param headers The HttpHeaders object to normalize
*/
var normalizeHttpHeaders = (headers = {}) => {
	const originalKeys = Object.keys(headers);
	return Object.keys(headers).map((k) => k.toLocaleLowerCase()).reduce((acc, key, index) => {
		acc[key] = headers[originalKeys[index]];
		return acc;
	}, {});
};
/**
* Builds a string of url parameters that
* @param params A map of url parameters
* @param shouldEncode true if you should encodeURIComponent() the values (true by default)
*/
var buildUrlParams = (params, shouldEncode = true) => {
	if (!params) return null;
	return Object.entries(params).reduce((accumulator, entry) => {
		const [key, value] = entry;
		let encodedValue;
		let item;
		if (Array.isArray(value)) {
			item = "";
			value.forEach((str) => {
				encodedValue = shouldEncode ? encodeURIComponent(str) : str;
				item += `${key}=${encodedValue}&`;
			});
			item.slice(0, -1);
		} else {
			encodedValue = shouldEncode ? encodeURIComponent(value) : value;
			item = `${key}=${encodedValue}`;
		}
		return `${accumulator}&${item}`;
	}, "").substr(1);
};
/**
* Build the RequestInit object based on the options passed into the initial request
* @param options The Http plugin options
* @param extra Any extra RequestInit values
*/
var buildRequestInit = (options, extra = {}) => {
	const output = Object.assign({
		method: options.method || "GET",
		headers: options.headers
	}, extra);
	const type = normalizeHttpHeaders(options.headers)["content-type"] || "";
	if (typeof options.data === "string") output.body = options.data;
	else if (type.includes("application/x-www-form-urlencoded")) {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(options.data || {})) params.set(key, value);
		output.body = params.toString();
	} else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
		const form = new FormData();
		if (options.data instanceof FormData) options.data.forEach((value, key) => {
			form.append(key, value);
		});
		else for (const key of Object.keys(options.data)) form.append(key, options.data[key]);
		output.body = form;
		const headers = new Headers(output.headers);
		headers.delete("content-type");
		output.headers = headers;
	} else if (type.includes("application/json") || typeof options.data === "object") output.body = JSON.stringify(options.data);
	return output;
};
var CapacitorHttpPluginWeb = class extends WebPlugin {
	/**
	* Perform an Http request given a set of options
	* @param options Options to build the HTTP request
	*/
	async request(options) {
		const requestInit = buildRequestInit(options, options.webFetchExtra);
		const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
		const url = urlParams ? `${options.url}?${urlParams}` : options.url;
		const response = await fetch(url, requestInit);
		const contentType = response.headers.get("content-type") || "";
		let { responseType = "text" } = response.ok ? options : {};
		if (contentType.includes("application/json")) responseType = "json";
		let data;
		let blob;
		switch (responseType) {
			case "arraybuffer":
			case "blob":
				blob = await response.blob();
				data = await readBlobAsBase64(blob);
				break;
			case "json":
				data = await response.json();
				break;
			default: data = await response.text();
		}
		const headers = {};
		response.headers.forEach((value, key) => {
			headers[key] = value;
		});
		return {
			data,
			headers,
			status: response.status,
			url: response.url
		};
	}
	/**
	* Perform an Http GET request given a set of options
	* @param options Options to build the HTTP request
	*/
	async get(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
	}
	/**
	* Perform an Http POST request given a set of options
	* @param options Options to build the HTTP request
	*/
	async post(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
	}
	/**
	* Perform an Http PUT request given a set of options
	* @param options Options to build the HTTP request
	*/
	async put(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
	}
	/**
	* Perform an Http PATCH request given a set of options
	* @param options Options to build the HTTP request
	*/
	async patch(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
	}
	/**
	* Perform an Http DELETE request given a set of options
	* @param options Options to build the HTTP request
	*/
	async delete(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
	}
};
registerPlugin("CapacitorHttp", { web: () => new CapacitorHttpPluginWeb() });
/******** END HTTP PLUGIN ********/
/******** SYSTEM BARS PLUGIN ********/
/**
* Available status bar styles.
*/
var SystemBarsStyle;
(function(SystemBarsStyle) {
	/**
	* Light system bar content on a dark background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Dark"] = "DARK";
	/**
	* For dark system bar content on a light background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Light"] = "LIGHT";
	/**
	* The style is based on the device appearance or the underlying content.
	* If the device is using Dark mode, the system bars content will be light.
	* If the device is using Light mode, the system bars content will be dark.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Default"] = "DEFAULT";
})(SystemBarsStyle || (SystemBarsStyle = {}));
/**
* Available system bar types.
*/
var SystemBarType;
(function(SystemBarType) {
	/**
	* The top status bar on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["StatusBar"] = "StatusBar";
	/**
	* The navigation bar (or gesture bar on iOS) on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["NavigationBar"] = "NavigationBar";
})(SystemBarType || (SystemBarType = {}));
var SystemBarsPluginWeb = class extends WebPlugin {
	async setStyle() {
		this.unavailable("not available for web");
	}
	async setAnimation() {
		this.unavailable("not available for web");
	}
	async show() {
		this.unavailable("not available for web");
	}
	async hide() {
		this.unavailable("not available for web");
	}
};
registerPlugin("SystemBars", { web: () => new SystemBarsPluginWeb() });
//#endregion
//#region node_modules/@capacitor/camera/dist/esm/definitions.js
/**
* @deprecated This enum is only meant to be used for deprecated `getPhoto` method.
* It will be removed in a future major version of the plugin, along with `getPhoto`.
*/
var CameraSource;
(function(CameraSource) {
	/**
	* Prompts the user to select either the photo album or take a photo.
	*/
	CameraSource["Prompt"] = "PROMPT";
	/**
	* Take a new photo using the camera.
	*/
	CameraSource["Camera"] = "CAMERA";
	/**
	* Pick an existing photo from the gallery or photo album.
	*/
	CameraSource["Photos"] = "PHOTOS";
})(CameraSource || (CameraSource = {}));
var CameraDirection;
(function(CameraDirection) {
	CameraDirection["Rear"] = "REAR";
	CameraDirection["Front"] = "FRONT";
})(CameraDirection || (CameraDirection = {}));
/**
* @deprecated This enum is only meant to be used for `ImageOptions` in deprecated `getPhoto` method.
* It will be removed in a future major version of the plugin, along with `getPhoto`.
*/
var CameraResultType;
(function(CameraResultType) {
	CameraResultType["Uri"] = "uri";
	CameraResultType["Base64"] = "base64";
	CameraResultType["DataUrl"] = "dataUrl";
})(CameraResultType || (CameraResultType = {}));
var MediaType;
(function(MediaType) {
	MediaType[MediaType["Photo"] = 0] = "Photo";
	MediaType[MediaType["Video"] = 1] = "Video";
})(MediaType || (MediaType = {}));
var MediaTypeSelection;
(function(MediaTypeSelection) {
	MediaTypeSelection[MediaTypeSelection["Photo"] = 0] = "Photo";
	MediaTypeSelection[MediaTypeSelection["Video"] = 1] = "Video";
	MediaTypeSelection[MediaTypeSelection["All"] = 2] = "All";
})(MediaTypeSelection || (MediaTypeSelection = {}));
var EncodingType;
(function(EncodingType) {
	EncodingType[EncodingType["JPEG"] = 0] = "JPEG";
	EncodingType[EncodingType["PNG"] = 1] = "PNG";
})(EncodingType || (EncodingType = {}));
/**
* Error codes returned by the Camera plugin.
* These values match the `code` field on rejected promises.
*
* @since 8.2.0
*/
var CameraErrorCode;
(function(CameraErrorCode) {
	/**
	* Camera access was denied by the user.
	*/
	CameraErrorCode["CameraPermissionDenied"] = "OS-PLUG-CAMR-0003";
	/**
	* Photo library / gallery access was denied by the user.
	*/
	CameraErrorCode["GalleryPermissionDenied"] = "OS-PLUG-CAMR-0005";
	/**
	* No camera hardware is available on the device.
	*/
	CameraErrorCode["NoCameraAvailable"] = "OS-PLUG-CAMR-0007";
	/**
	* The user cancelled the take photo action.
	*/
	CameraErrorCode["TakePhotoCancelled"] = "OS-PLUG-CAMR-0006";
	/**
	* Failed to take photo.
	*/
	CameraErrorCode["TakePhotoFailed"] = "OS-PLUG-CAMR-0010";
	/**
	* The take photo action received invalid arguments.
	* @platform ios
	*/
	CameraErrorCode["TakePhotoInvalidArguments"] = "OS-PLUG-CAMR-0014";
	/**
	* The selected file contains invalid image data.
	* @platform ios
	*/
	CameraErrorCode["InvalidImageData"] = "OS-PLUG-CAMR-0008";
	/**
	* Failed to edit image.
	*/
	CameraErrorCode["EditPhotoFailed"] = "OS-PLUG-CAMR-0009";
	/**
	* The user cancelled the edit photo action.
	*/
	CameraErrorCode["EditPhotoCancelled"] = "OS-PLUG-CAMR-0013";
	/**
	* The URI parameter for editing is empty.
	* @platform android
	*/
	CameraErrorCode["EditPhotoEmptyUri"] = "OS-PLUG-CAMR-0024";
	/**
	* Failed to retrieve an image from the gallery.
	*/
	CameraErrorCode["ImageNotFound"] = "OS-PLUG-CAMR-0011";
	/**
	* Failed to process the selected image.
	*/
	CameraErrorCode["ProcessImageFailed"] = "OS-PLUG-CAMR-0012";
	/**
	* Failed to choose media from the gallery.
	*/
	CameraErrorCode["ChooseMediaFailed"] = "OS-PLUG-CAMR-0018";
	/**
	* The user cancelled choosing media from the gallery.
	*/
	CameraErrorCode["ChooseMediaCancelled"] = "OS-PLUG-CAMR-0020";
	/**
	* Failed to retrieve the media file path.
	* @platform android
	*/
	CameraErrorCode["MediaPathError"] = "OS-PLUG-CAMR-0021";
	/**
	* Failed to retrieve an image from the provided URI.
	*/
	CameraErrorCode["FetchImageFromUriFailed"] = "OS-PLUG-CAMR-0028";
	/**
	* Failed to record video.
	*/
	CameraErrorCode["RecordVideoFailed"] = "OS-PLUG-CAMR-0016";
	/**
	* The user cancelled the video recording.
	*/
	CameraErrorCode["RecordVideoCancelled"] = "OS-PLUG-CAMR-0017";
	/**
	* Failed to retrieve a video from the gallery.
	* @platform ios
	*/
	CameraErrorCode["VideoNotFound"] = "OS-PLUG-CAMR-0025";
	/**
	* Failed to play video.
	*/
	CameraErrorCode["PlayVideoFailed"] = "OS-PLUG-CAMR-0023";
	/**
	* Failed to encode the media result.
	* @platform ios
	*/
	CameraErrorCode["EncodeResultFailed"] = "OS-PLUG-CAMR-0019";
	/**
	* The selected file does not exist.
	*/
	CameraErrorCode["FileNotFound"] = "OS-PLUG-CAMR-0027";
	/**
	* Invalid argument provided to a plugin method.
	* @platform android
	*/
	CameraErrorCode["InvalidArgument"] = "OS-PLUG-CAMR-0031";
	/**
	* A general plugin error occurred.
	* @platform ios
	*/
	CameraErrorCode["GeneralError"] = "OS-PLUG-CAMR-0026";
})(CameraErrorCode || (CameraErrorCode = {}));
//#endregion
//#region node_modules/@capacitor/camera/dist/esm/web.js
var CameraWeb = class extends WebPlugin {
	async takePhoto(options) {
		return new Promise(async (resolve, reject) => {
			if (options.webUseInput) this.takePhotoCameraInputExperience(options, resolve, reject);
			else this.takePhotoCameraExperience(options, resolve, reject);
		});
	}
	async recordVideo(_options) {
		throw this.unimplemented("recordVideo is not implemented on Web.");
	}
	async playVideo(_options) {
		throw this.unimplemented("playVideo is not implemented on Web.");
	}
	async chooseFromGallery(options) {
		return new Promise(async (resolve, reject) => {
			this.galleryInputExperience(options, resolve, reject);
		});
	}
	async editPhoto(_options) {
		throw this.unimplemented("editPhoto is not implemented on Web.");
	}
	async editURIPhoto(_options) {
		throw this.unimplemented("editURIPhoto is not implemented on Web.");
	}
	async getPhoto(options) {
		return new Promise(async (resolve, reject) => {
			if (options.webUseInput || options.source === CameraSource.Photos) this.fileInputExperience(options, resolve, reject);
			else if (options.source === CameraSource.Prompt) {
				let actionSheet = document.querySelector("pwa-action-sheet");
				if (!actionSheet) {
					actionSheet = document.createElement("pwa-action-sheet");
					document.body.appendChild(actionSheet);
				}
				actionSheet.header = options.promptLabelHeader || "Photo";
				actionSheet.cancelable = false;
				actionSheet.options = [{ title: options.promptLabelPhoto || "From Photos" }, { title: options.promptLabelPicture || "Take Picture" }];
				actionSheet.addEventListener("onSelection", async (e) => {
					if (e.detail === 0) this.fileInputExperience(options, resolve, reject);
					else this.cameraExperience(options, resolve, reject);
				});
			} else this.cameraExperience(options, resolve, reject);
		});
	}
	async pickImages(_options) {
		return new Promise(async (resolve, reject) => {
			this.multipleFileInputExperience(resolve, reject);
		});
	}
	async cameraExperience(options, resolve, reject) {
		await this._setupPWACameraModal(options.direction, (photo) => this._getCameraPhoto(photo, options), () => this.fileInputExperience(options, resolve, reject), resolve, reject);
	}
	fileInputExperience(options, resolve, reject) {
		let input = document.querySelector("#_capacitor-camera-input");
		const cleanup = () => {
			var _a;
			(_a = input.parentNode) === null || _a === void 0 || _a.removeChild(input);
		};
		if (!input) {
			input = document.createElement("input");
			input.id = "_capacitor-camera-input";
			input.type = "file";
			input.hidden = true;
			document.body.appendChild(input);
			input.addEventListener("change", (_e) => {
				const file = input.files[0];
				let format = "jpeg";
				if (file.type === "image/png") format = "png";
				else if (file.type === "image/gif") format = "gif";
				if (options.resultType === "dataUrl" || options.resultType === "base64") {
					const reader = new FileReader();
					reader.addEventListener("load", () => {
						if (options.resultType === "dataUrl") resolve({
							dataUrl: reader.result,
							format
						});
						else if (options.resultType === "base64") {
							const b64 = reader.result.split(",")[1];
							resolve({
								base64String: b64,
								format
							});
						}
						cleanup();
					});
					reader.readAsDataURL(file);
				} else {
					resolve({
						webPath: URL.createObjectURL(file),
						format
					});
					cleanup();
				}
			});
			input.addEventListener("cancel", (_e) => {
				reject(new CapacitorException("User cancelled photos app"));
				cleanup();
			});
		}
		input.accept = "image/*";
		input.capture = true;
		if (options.source === CameraSource.Photos || options.source === CameraSource.Prompt) input.removeAttribute("capture");
		else if (options.direction === CameraDirection.Front) input.capture = "user";
		else if (options.direction === CameraDirection.Rear) input.capture = "environment";
		input.click();
	}
	multipleFileInputExperience(resolve, reject) {
		let input = document.querySelector("#_capacitor-camera-input-multiple");
		const cleanup = () => {
			var _a;
			(_a = input.parentNode) === null || _a === void 0 || _a.removeChild(input);
		};
		if (!input) {
			input = document.createElement("input");
			input.id = "_capacitor-camera-input-multiple";
			input.type = "file";
			input.hidden = true;
			input.multiple = true;
			document.body.appendChild(input);
			input.addEventListener("change", (_e) => {
				const photos = [];
				for (let i = 0; i < input.files.length; i++) {
					const file = input.files[i];
					let format = "jpeg";
					if (file.type === "image/png") format = "png";
					else if (file.type === "image/gif") format = "gif";
					photos.push({
						webPath: URL.createObjectURL(file),
						format
					});
				}
				resolve({ photos });
				cleanup();
			});
			input.addEventListener("cancel", (_e) => {
				reject(new CapacitorException("User cancelled photos app"));
				cleanup();
			});
		}
		input.accept = "image/*";
		input.click();
	}
	_getCameraPhoto(photo, options) {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			const format = this._getFileFormat(photo);
			if (options.resultType === "uri") resolve({
				webPath: URL.createObjectURL(photo),
				format,
				saved: false
			});
			else {
				reader.readAsDataURL(photo);
				reader.onloadend = () => {
					const r = reader.result;
					if (options.resultType === "dataUrl") resolve({
						dataUrl: r,
						format,
						saved: false
					});
					else resolve({
						base64String: r.split(",")[1],
						format,
						saved: false
					});
				};
				reader.onerror = (e) => {
					reject(e);
				};
			}
		});
	}
	async takePhotoCameraExperience(options, resolve, reject) {
		await this._setupPWACameraModal(options.cameraDirection, (photo) => {
			var _a;
			return this._buildPhotoMediaResult(photo, (_a = options.includeMetadata) !== null && _a !== void 0 ? _a : false);
		}, () => this.takePhotoCameraInputExperience(options, resolve, reject), resolve, reject);
	}
	takePhotoCameraInputExperience(options, resolve, reject) {
		const input = this._createFileInput("_capacitor-camera-input-takephoto");
		const cleanup = () => {
			var _a;
			(_a = input.parentNode) === null || _a === void 0 || _a.removeChild(input);
		};
		input.onchange = async (_e) => {
			var _a;
			if (!this._validateFileInput(input, reject, cleanup)) return;
			const file = input.files[0];
			resolve(await this._buildPhotoMediaResult(file, (_a = options.includeMetadata) !== null && _a !== void 0 ? _a : false));
			cleanup();
		};
		input.oncancel = () => {
			reject(new CapacitorException("User cancelled photos app"));
			cleanup();
		};
		input.accept = "image/*";
		if (options.cameraDirection === CameraDirection.Front) input.capture = "user";
		else input.capture = "environment";
		input.click();
	}
	galleryInputExperience(options, resolve, reject) {
		var _a, _b;
		const input = this._createFileInput("_capacitor-camera-input-gallery");
		input.multiple = (_a = options.allowMultipleSelection) !== null && _a !== void 0 ? _a : false;
		const cleanup = () => {
			var _a;
			(_a = input.parentNode) === null || _a === void 0 || _a.removeChild(input);
		};
		input.onchange = async (_e) => {
			var _a;
			if (!this._validateFileInput(input, reject, cleanup)) return;
			const results = [];
			for (let i = 0; i < input.files.length; i++) {
				const file = input.files[i];
				if (file.type.startsWith("image/")) results.push(await this._buildPhotoMediaResult(file, (_a = options.includeMetadata) !== null && _a !== void 0 ? _a : false));
				else if (file.type.startsWith("video/")) {
					const format = this._getFileFormat(file);
					let thumbnail;
					let resolution;
					let duration;
					try {
						const videoInfo = await this._getVideoMetadata(file);
						thumbnail = videoInfo.thumbnail;
						if (options.includeMetadata) {
							resolution = videoInfo.resolution;
							duration = videoInfo.duration;
						}
					} catch (e) {
						console.warn("Failed to get video metadata:", e);
					}
					const result = {
						type: MediaType.Video,
						thumbnail,
						webPath: URL.createObjectURL(file),
						saved: false
					};
					if (options.includeMetadata) result.metadata = {
						format,
						resolution,
						size: file.size,
						creationDate: new Date(file.lastModified).toISOString(),
						duration
					};
					results.push(result);
				}
			}
			resolve({ results });
			cleanup();
		};
		input.oncancel = () => {
			reject(new CapacitorException("User cancelled photos app"));
			cleanup();
		};
		const mediaType = (_b = options.mediaType) !== null && _b !== void 0 ? _b : MediaTypeSelection.Photo;
		if (mediaType === MediaTypeSelection.Photo) input.accept = "image/*";
		else if (mediaType === MediaTypeSelection.Video) input.accept = "video/*";
		else input.accept = "image/*,video/*";
		input.click();
	}
	_getFileFormat(file) {
		if (file.type === "image/png") return "png";
		else if (file.type === "image/gif") return "gif";
		else if (file.type.startsWith("video/")) return file.type.split("/")[1];
		else if (file.type.startsWith("image/")) return "jpeg";
		return file.type.split("/")[1] || "jpeg";
	}
	async _buildPhotoMediaResult(file, includeMetadata) {
		const format = this._getFileFormat(file);
		const thumbnail = await this._getBase64FromFile(file);
		const result = {
			type: MediaType.Photo,
			thumbnail,
			webPath: URL.createObjectURL(file),
			saved: false
		};
		if (includeMetadata) result.metadata = {
			format,
			resolution: await this._getImageResolution(file),
			size: file.size,
			creationDate: "lastModified" in file ? new Date(file.lastModified).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
		};
		return result;
	}
	_validateFileInput(input, reject, cleanup) {
		if (!input.files || input.files.length === 0) {
			reject(new CapacitorException(input.multiple ? "No files selected" : "No file selected"));
			cleanup();
			return false;
		}
		return true;
	}
	async _setupPWACameraModal(cameraDirection, onPhotoCallback, fallbackCallback, resolve, reject) {
		if (customElements.get("pwa-camera-modal")) {
			const cameraModal = document.createElement("pwa-camera-modal");
			cameraModal.facingMode = cameraDirection === CameraDirection.Front ? "user" : "environment";
			document.body.appendChild(cameraModal);
			try {
				await cameraModal.componentOnReady();
				cameraModal.addEventListener("onPhoto", async (e) => {
					const photo = e.detail;
					if (photo === null) reject(new CapacitorException("User cancelled photos app"));
					else if (photo instanceof Error) reject(photo);
					else resolve(await onPhotoCallback(photo));
					cameraModal.dismiss();
					document.body.removeChild(cameraModal);
				});
				cameraModal.present();
			} catch (e) {
				fallbackCallback();
			}
		} else {
			console.error(`Unable to load PWA Element 'pwa-camera-modal'. See the docs: https://capacitorjs.com/docs/web/pwa-elements.`);
			fallbackCallback();
		}
	}
	_createFileInput(id) {
		let input = document.querySelector(`#${id}`);
		if (!input) {
			input = document.createElement("input");
			input.id = id;
			input.type = "file";
			input.hidden = true;
			document.body.appendChild(input);
		}
		return input;
	}
	async _getImageResolution(image) {
		try {
			const bitmap = await createImageBitmap(image);
			const resolution = `${bitmap.width}x${bitmap.height}`;
			bitmap.close();
			return resolution;
		} catch (e) {
			console.warn("Failed to get image resolution:", e);
			return;
		}
	}
	_getBase64FromFile(file) {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onloadend = () => {
				const base64 = reader.result.split(",")[1];
				resolve(base64);
			};
			reader.onerror = (e) => {
				reject(e);
			};
			reader.readAsDataURL(file);
		});
	}
	_getVideoMetadata(videoFile) {
		return new Promise((resolve) => {
			const video = document.createElement("video");
			video.preload = "metadata";
			video.muted = true;
			video.onloadedmetadata = () => {
				const seekTime = Math.min(1, video.duration * .1);
				video.currentTime = seekTime;
			};
			video.onseeked = () => {
				const result = {
					resolution: `${video.videoWidth}x${video.videoHeight}`,
					duration: video.duration
				};
				try {
					const canvas = document.createElement("canvas");
					canvas.width = video.videoWidth;
					canvas.height = video.videoHeight;
					const ctx = canvas.getContext("2d");
					if (ctx) {
						ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
						result.thumbnail = canvas.toDataURL("image/jpeg", .8).split(",")[1];
					}
				} catch (e) {
					console.warn("Failed to generate video thumbnail:", e);
				}
				URL.revokeObjectURL(video.src);
				resolve(result);
			};
			video.onerror = () => {
				URL.revokeObjectURL(video.src);
				resolve({});
			};
			video.src = URL.createObjectURL(videoFile);
		});
	}
	async checkPermissions() {
		if (typeof navigator === "undefined" || !navigator.permissions) throw this.unavailable("Permissions API not available in this browser");
		try {
			return {
				camera: (await window.navigator.permissions.query({ name: "camera" })).state,
				photos: "granted"
			};
		} catch (_a) {
			throw this.unavailable("Camera permissions are not available in this browser");
		}
	}
	async requestPermissions() {
		throw this.unimplemented("Not implemented on web.");
	}
	async pickLimitedLibraryPhotos() {
		throw this.unavailable("Not implemented on web.");
	}
	async getLimitedLibraryPhotos() {
		throw this.unavailable("Not implemented on web.");
	}
};
new CameraWeb();
//#endregion
//#region node_modules/@capacitor/camera/dist/esm/index.js
var Camera = registerPlugin("Camera", { web: () => new CameraWeb() });
//#endregion
export { Capacitor as i, CameraResultType as n, CameraSource as r, Camera as t };
