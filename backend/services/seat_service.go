package services

import (
	"errors"
	"fmt"
	"math/rand"
	"time"
)

// Inisialisasi seed randomizer
func init() {
	rand.Seed(time.Now().UnixNano())
}

func GenerateUniqueSeats(aircraftType string) ([]string, error) {
	var rows int
	var letters []string

	// Tentukan mapping berdasarkan tipe pesawat
	switch aircraftType {
	case "ATR":
		rows = 18
		letters = []string{"A", "C", "D", "F"}
	case "Airbus 320", "Boeing 737 Max":
		rows = 32
		letters = []string{"A", "B", "C", "D", "E", "F"}
	default:
		return nil, errors.New("invalid aircraft type")
	}

	// Buat pool seluruh kursi yang tersedia
	var seatPool []string
	for r := 1; r <= rows; r++ {
		for _, l := range letters {
			seatPool = append(seatPool, fmt.Sprintf("%d%s", r, l))
		}
	}

	// Shuffle algoritma (Fisher-Yates)
	rand.Shuffle(len(seatPool), func(i, j int) {
		seatPool[i], seatPool[j] = seatPool[j], seatPool[i]
	})

	// Ambil 3 kursi pertama yang sudah diacak
	return seatPool[:3], nil
}
