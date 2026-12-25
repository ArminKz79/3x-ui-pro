package service

import (
	"testing"

	"github.com/mhsanaei/3x-ui/v3/internal/database"
	"github.com/mhsanaei/3x-ui/v3/internal/database/model"
)

func TestChangeInboundIDAndSequenceReuse(t *testing.T) {
	setupConflictDB(t)
	db := database.GetDB()
	svc := &InboundService{}

	add := func(tag string, port int) *model.Inbound {
		ib := &model.Inbound{Tag: tag, Port: port, Protocol: model.VLESS, Settings: `{"clients":[]}`}
		if err := db.Create(ib).Error; err != nil {
			t.Fatalf("create %s: %v", tag, err)
		}
		return ib
	}
	first := add("a", 10001)
	second := add("b", 10002)

	if _, err := svc.DelInbound(second.Id); err != nil {
		t.Fatalf("delete: %v", err)
	}
	if again := add("c", 10003); again.Id != second.Id {
		t.Fatalf("new inbound id = %d, want the freed %d", again.Id, second.Id)
	}

	if err := svc.ChangeInboundID(first.Id, second.Id); err == nil {
		t.Fatal("taking a used ID must fail")
	}
	if err := db.Model(&model.Inbound{}).Where("id = ?", first.Id).UpdateColumn("enable", false).Error; err != nil {
		t.Fatal(err)
	}
	if err := svc.ChangeInboundID(first.Id, 9); err != nil {
		t.Fatalf("change: %v", err)
	}
	var moved model.Inbound
	if err := db.Where("id = ?", 9).First(&moved).Error; err != nil || moved.Tag != "a" {
		t.Fatalf("moved inbound = %+v, err %v", moved, err)
	}
	if next := add("d", 10004); next.Id != 10 {
		t.Fatalf("next id = %d, want 10", next.Id)
	}
}
