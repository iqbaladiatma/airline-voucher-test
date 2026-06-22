package main

import (
	"airline-voucher/config"
	"airline-voucher/controllers"

	"github.com/gin-gonic/gin"
)

func main() {
	// Koneksi DB dan Auto-Migrate
	config.ConnectDatabase()

	r := gin.Default()

	// Simple CORS Middleware untuk React
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	api := r.Group("/api")
	{
		api.POST("/check", controllers.CheckFlight)
		api.POST("/generate", controllers.GenerateVoucher)
	}

	r.Run(":8080")
}
