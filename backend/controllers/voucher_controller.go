package controllers

import (
	"airline-voucher/config"
	"airline-voucher/models"
	"airline-voucher/services"
	"net/http"

	"github.com/gin-gonic/gin"
)

func CheckFlight(c *gin.Context) {
	var req struct {
		FlightNumber string `json:"flightNumber" binding:"required"`
		Date         string `json:"date" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var count int64
	config.DB.Model(&models.Voucher{}).
		Where("flight_number = ? AND flight_date = ?", req.FlightNumber, req.Date).
		Count(&count)

	c.JSON(http.StatusOK, gin.H{"exists": count > 0})
}

func GenerateVoucher(c *gin.Context) {
	var req struct {
		Name         string `json:"name" binding:"required"`
		ID           string `json:"id" binding:"required"`
		FlightNumber string `json:"flightNumber" binding:"required"`
		Date         string `json:"date" binding:"required"`
		Aircraft     string `json:"aircraft" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var count int64
	config.DB.Model(&models.Voucher{}).
		Where("flight_number = ? AND flight_date = ?", req.FlightNumber, req.Date).
		Count(&count)

	if count > 0 {
		c.JSON(http.StatusConflict, gin.H{"error": "vouchers already generated for this flight and date"})
		return
	}

	seats, err := services.GenerateUniqueSeats(req.Aircraft)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	v := models.Voucher{
		CrewName:     req.Name,
		CrewID:       req.ID,
		FlightNumber: req.FlightNumber,
		FlightDate:   req.Date,
		AircraftType: req.Aircraft,
		Seat1:        seats[0],
		Seat2:        seats[1],
		Seat3:        seats[2],
	}

	if err := config.DB.Create(&v).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to save record"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"success": true, "seats": seats})
}
