package controllers

import (
	"airline-voucher/config"
	"airline-voucher/models"
	"airline-voucher/services"
	"net/http"

	"github.com/gin-gonic/gin"
)

// POST /api/check
func CheckFlight(c *gin.Context) {
	var request struct {
		FlightNumber string `json:"flightNumber" binding:"required"`
		Date         string `json:"date" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var count int64
	config.DB.Model(&models.Voucher{}).
		Where("flight_number = ? AND flight_date = ?", request.FlightNumber, request.Date).
		Count(&count)

	c.JSON(http.StatusOK, gin.H{"exists": count > 0})
}

// POST /api/generate
func GenerateVoucher(c *gin.Context) {
	var request struct {
		Name         string `json:"name" binding:"required"`
		ID           string `json:"id" binding:"required"`
		FlightNumber string `json:"flightNumber" binding:"required"`
		Date         string `json:"date" binding:"required"`
		Aircraft     string `json:"aircraft" binding:"required"`
	}

	if err := c.ShouldBindJSON(&request); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Cek ulang duplikasi untuk keamanan tambahan
	var count int64
	config.DB.Model(&models.Voucher{}).
		Where("flight_number = ? AND flight_date = ?", request.FlightNumber, request.Date).
		Count(&count)

	if count > 0 {
		c.JSON(http.StatusConflict, gin.H{"error": "Vouchers already generated for this flight and date."})
		return
	}

	// Generate kursi via Service
	seats, err := services.GenerateUniqueSeats(request.Aircraft)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	voucher := models.Voucher{
		CrewName:     request.Name,
		CrewID:       request.ID,
		FlightNumber: request.FlightNumber,
		FlightDate:   request.Date,
		AircraftType: request.Aircraft,
		Seat1:        seats[0],
		Seat2:        seats[1],
		Seat3:        seats[2],
	}

	// Simpan ke Database
	if err := config.DB.Create(&voucher).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save to database"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"seats":   seats,
	})
}
