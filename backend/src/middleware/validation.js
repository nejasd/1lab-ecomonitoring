// Simple validation helpers
export function validateBody(required = []) {
	return (req, res, next) => {
		const missing = [];
		for (const field of required) {
			if (req.body == null || req.body[field] === undefined || req.body[field] === null || req.body[field] === '') missing.push(field);
		}
		if (missing.length) return res.status(400).json({ success: false, message: 'Missing required fields', missing });
		next();
	};
}

export function validateQuery(required = []) {
	return (req, res, next) => {
		const missing = [];
		for (const field of required) {
			if (req.query == null || req.query[field] === undefined || req.query[field] === null || req.query[field] === '') missing.push(field);
		}
		if (missing.length) return res.status(400).json({ success: false, message: 'Missing required query params', missing });
		next();
	};
}

export default { validateBody, validateQuery };
