package middleware

import (
	"log"
	"time"

	"github.com/gin-gonic/gin"
)

// SafeLogger logs minimal request metadata (method, route path, status, latency)
// without recording query values, Authorization headers, cookies, IPs, or bodies.
func SafeLogger() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		c.Next()

		route := c.FullPath()
		if route == "" {
			route = c.Request.URL.Path
		}

		log.Printf(
			"method=%s route=%s status=%d latency_ms=%d",
			c.Request.Method,
			route,
			c.Writer.Status(),
			time.Since(start).Milliseconds(),
		)
	}
}
