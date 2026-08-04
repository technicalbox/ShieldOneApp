//#region node_modules/.nitro/vite/services/ssr/assets/search-CyEBosMa.js
/**
* Extracts entities from raw text.
*/
function extractEntities(text) {
	const entities = [];
	const phones = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g);
	if (phones) phones.forEach((p) => entities.push({
		type: "phone",
		value: p
	}));
	const urls = text.match(/https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/g);
	if (urls) urls.forEach((u) => entities.push({
		type: "url",
		value: u
	}));
	const emails = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi);
	if (emails) emails.forEach((e) => entities.push({
		type: "email",
		value: e
	}));
	const upis = text.match(/[a-zA-Z0-9_.-]+@[a-zA-Z]{3,}/g);
	if (upis) upis.forEach((u) => {
		if (!emails?.includes(u)) entities.push({
			type: "upi",
			value: u
		});
	});
	return entities;
}
//#endregion
export { extractEntities };
