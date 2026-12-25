package service

import (
	"context"
	"math"
	"slices"

	"github.com/mhsanaei/3x-ui/v3/internal/database"
	"github.com/mhsanaei/3x-ui/v3/internal/database/inboundmove"
	"github.com/mhsanaei/3x-ui/v3/internal/database/model"
	"github.com/mhsanaei/3x-ui/v3/internal/util/common"
	"github.com/mhsanaei/3x-ui/v3/internal/xray"

	"gorm.io/gorm"
)

// ChangeInboundID renumbers a disabled local inbound and re-keys every row that
// refers to it. The inbound must be disabled so Xray holds no live counters or
// users under the old id.
func (s *InboundService) ChangeInboundID(oldID, newID int) error {
	if newID <= 0 || newID > math.MaxInt32 {
		return common.NewError("the new ID must be a positive number")
	}
	if oldID == newID {
		return nil
	}
	defer InvalidateSubData()
	return runSerializedTx(func(tx *gorm.DB) error {
		if err := database.LockPostgresWriter(tx); err != nil {
			return err
		}
		var inbound model.Inbound
		if err := tx.Select("id", "node_id", "enable").Where("id = ?", oldID).First(&inbound).Error; err != nil {
			return err
		}
		if inbound.NodeID != nil {
			return common.NewError("the ID of a node inbound cannot be changed")
		}
		if inbound.Enable {
			return common.NewError("disable the inbound and wait a few seconds before changing its ID")
		}
		var taken int64
		if err := tx.Model(&model.Inbound{}).Where("id = ?", newID).Count(&taken).Error; err != nil {
			return err
		}
		if taken > 0 {
			return common.NewError("this ID already belongs to another inbound")
		}
		ctx := context.Background()
		for _, id := range []int{oldID, newID} {
			if err := inboundmove.CheckInboundFence(ctx, tx, id); err != nil {
				return err
			}
		}

		// Anything still keyed by the free id is a leftover of a deleted inbound.
		if err := purgeInboundIDLeftovers(tx, newID); err != nil {
			return err
		}
		if err := tx.Exec("UPDATE inbounds SET id = ? WHERE id = ?", newID, oldID).Error; err != nil {
			return err
		}
		if err := tx.Exec("DELETE FROM inbound_membership_revisions WHERE inbound_id = ?", newID).Error; err != nil {
			return err
		}
		if err := tx.Exec("UPDATE inbound_membership_revisions SET inbound_id = ? WHERE inbound_id = ?", newID, oldID).Error; err != nil {
			return err
		}
		for _, ref := range []struct {
			model  any
			column string
		}{
			{&model.ClientInbound{}, "inbound_id"},
			{&xray.ClientTraffic{}, "inbound_id"},
			{&model.Host{}, "inbound_id"},
			{&model.InboundFallback{}, "master_id"},
			{&model.InboundFallback{}, "child_id"},
		} {
			if err := tx.Model(ref.model).Where(ref.column+" = ?", oldID).UpdateColumn(ref.column, newID).Error; err != nil {
				return err
			}
		}

		// The runtime stat email embeds the inbound id; keep the usage history.
		var mappings []model.ClientInboundTraffic
		if err := tx.Where("inbound_id = ?", oldID).Find(&mappings).Error; err != nil {
			return err
		}
		for _, m := range mappings {
			if err := tx.Model(&model.ClientInboundTraffic{}).Where("id = ?", m.Id).Updates(map[string]any{
				"inbound_id": newID,
				"stat_email": clientInboundStatEmail(m.Email, newID),
			}).Error; err != nil {
				return err
			}
		}

		var balancers []model.SubBalancer
		if err := tx.Find(&balancers).Error; err != nil {
			return err
		}
		for i := range balancers {
			at := slices.Index(balancers[i].InboundIds, oldID)
			if at < 0 {
				continue
			}
			balancers[i].InboundIds[at] = newID
			if err := tx.Save(&balancers[i]).Error; err != nil {
				return err
			}
		}
		return resetInboundIDSequence(tx)
	})
}

func purgeInboundIDLeftovers(tx *gorm.DB, id int) error {
	if err := tx.Where("inbound_id = ?", id).Delete(&model.ClientInbound{}).Error; err != nil {
		return err
	}
	if err := tx.Where("inbound_id = ?", id).Delete(&model.ClientInboundTraffic{}).Error; err != nil {
		return err
	}
	if err := tx.Where("master_id = ? OR child_id = ?", id, id).Delete(&model.InboundFallback{}).Error; err != nil {
		return err
	}
	_, err := database.DeleteHosts(tx, "inbound_id = ?", id)
	return err
}

// resetInboundIDSequence makes the next new inbound take the highest existing
// id plus one, so deleting the last inbound does not leave a permanent gap.
func resetInboundIDSequence(tx *gorm.DB) error {
	if database.IsPostgres() {
		return tx.Exec("SELECT setval(pg_get_serial_sequence('inbounds', 'id'), COALESCE(MAX(id), 0) + 1, false) FROM inbounds").Error
	}
	var tables int64
	if err := tx.Raw("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = 'sqlite_sequence'").Scan(&tables).Error; err != nil || tables == 0 {
		return err
	}
	return tx.Exec("UPDATE sqlite_sequence SET seq = (SELECT COALESCE(MAX(id), 0) FROM inbounds) WHERE name = ?", "inbounds").Error
}
