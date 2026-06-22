package config

import (
	"airline-voucher/models"
	"log"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

var DB *gorm.DB

func ConnectDatabase() {
	database, err := gorm.Open(sqlite.Open("vouchers.db"), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database!", err)
	}

	if err = database.AutoMigrate(&models.Voucher{}); err != nil {
		log.Fatal("Failed to auto-migrate database!", err)
	}

	DB = database
}
