package config

import (
	"airline-voucher/models"
	"log"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

var DB *gorm.DB

func ConnectDatabase() {
	db, err := gorm.Open(sqlite.Open("vouchers.db"), &gorm.Config{})
	if err != nil {
		log.Fatal("failed to connect to database: ", err)
	}

	if err = db.AutoMigrate(&models.Voucher{}); err != nil {
		log.Fatal("failed to run migrations: ", err)
	}

	DB = db
}
