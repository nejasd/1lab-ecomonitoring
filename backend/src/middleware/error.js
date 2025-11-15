// Centralized error handling middleware for Express
export default function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
	const status = err.status || err.statusCode || 500;
	const payload = {
		success: false,
		message: err.message || 'Internal Server Error'
	};

	// Include extra debug info in non-production
	if (process.env.NODE_ENV !== 'production') {
		payload.stack = err.stack;
	}

	res.status(status).json(payload);
}
