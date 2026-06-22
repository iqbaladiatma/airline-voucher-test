package models

import "time"

type Voucher struct {
	ID           uint      `gorm:"primarykey;autoIncrement"  json:"id"`
	CrewName     string    `gorm:"not null"                  json:"crew_name"`
	CrewID       string    `gorm:"not null"                  json:"crew_id"`
	FlightNumber string    `gorm:"not null;uniqueIndex:idx_flight_date" json:"flight_number"`
	FlightDate   string    `gorm:"not null;uniqueIndex:idx_flight_date" json:"flight_date"`
	AircraftType string    `gorm:"not null"                  json:"aircraft_type"`
	Seat1        string    `gorm:"not null"                  json:"seat1"`
	Seat2        string    `gorm:"not null"                  json:"seat2"`
	Seat3        string    `gorm:"not null"                  json:"seat3"`
	CreatedAt    time.Time `json:"created_at"`
}
