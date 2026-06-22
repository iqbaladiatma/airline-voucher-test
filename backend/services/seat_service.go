package services

import (
	"errors"
	"fmt"
	"math/rand"
)

type aircraftConfig struct {
	rows    int
	columns []string
}

var layouts = map[string]aircraftConfig{
	"ATR":             {rows: 18, columns: []string{"A", "C", "D", "F"}},
	"Airbus 320":      {rows: 32, columns: []string{"A", "B", "C", "D", "E", "F"}},
	"Boeing 737 Max":  {rows: 32, columns: []string{"A", "B", "C", "D", "E", "F"}},
}

func GenerateUniqueSeats(aircraftType string) ([]string, error) {
	cfg, ok := layouts[aircraftType]
	if !ok {
		return nil, errors.New("invalid aircraft type")
	}

	seats := make([]string, 0, cfg.rows*len(cfg.columns))
	for r := 1; r <= cfg.rows; r++ {
		for _, col := range cfg.columns {
			seats = append(seats, fmt.Sprintf("%d%s", r, col))
		}
	}

	rand.Shuffle(len(seats), func(i, j int) {
		seats[i], seats[j] = seats[j], seats[i]
	})

	return seats[:3], nil
}
