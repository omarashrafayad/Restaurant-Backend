import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { APi_TAGS } from '../common/swagger/constant.js';
import { Public } from '../auth/decorator/public.decorator.js';
import { Authorize } from '../auth/decorator/roles.decorator.js';
import { Roles } from '../common/constants/roles.constant.js';
import { SettingsService } from './settings.service.js';
import {
  ToggleOrdersDto,
  UpdateOpeningHoursDto,
  UpdateSettingsDto,
} from './dtos/update-settings.dto.js';

@ApiTags(APi_TAGS.SETTINGS)
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @ApiOperation({ summary: 'Restaurant profile, contact numbers, opening hours and open/closed status' })
  @ApiResponse({ status: 200, description: 'Public restaurant settings and live open/closed status' })
  @Public()
  @Get()
  getPublic() {
    return this.settingsService.getPublic();
  }

  @ApiOperation({
    summary: 'Get restaurant working hours and live open/closed status',
    description:
      'Returns the weekly working hours schedule (with Arabic/English weekday names), todayHours, restaurant timezone, currentTime, and whether orders are currently accepted.',
  })
  @ApiResponse({ status: 200, description: 'Working hours and current open/closed status' })
  @Public()
  @Get('opening-hours')
  getOpeningHours() {
    return this.settingsService.getOpeningHours();
  }

  @ApiOperation({ summary: 'Full settings (staff)' })
  @Authorize(Roles.ADMIN, Roles.MANAGER)
  @Get('admin')
  getAll() {
    return this.settingsService.get();
  }

  @ApiOperation({ summary: 'Update restaurant settings' })
  @ApiBody({ type: UpdateSettingsDto })
  @Authorize(Roles.ADMIN)
  @Patch()
  update(@Body() body: UpdateSettingsDto) {
    return this.settingsService.update(body);
  }

  @ApiOperation({
    summary: 'Set restaurant working hours (orders outside these hours are rejected with 400 error)',
    description:
      'Configure weekly working hours via `openingHours` (0=Sun..6=Sat) or uniform daily hours via `dailyOpen` & `dailyClose` (plus optional `closedDays`). Supports after-midnight closing (e.g. 12:00 to 02:00). Any order placed outside working hours returns a 400 error with the closed message.',
  })
  @ApiBody({ type: UpdateOpeningHoursDto })
  @ApiResponse({ status: 200, description: 'Updated working hours and live open/closed status' })
  @ApiResponse({ status: 400, description: 'Invalid time format or conflicting fields' })
  @Authorize(Roles.ADMIN, Roles.MANAGER)
  @Patch('opening-hours')
  updateOpeningHours(@Body() body: UpdateOpeningHoursDto) {
    return this.settingsService.updateOpeningHours(body);
  }

  @ApiOperation({ summary: 'Pause / resume receiving orders (quick switch for the cashier)' })
  @ApiBody({ type: ToggleOrdersDto })
  @Authorize(Roles.ADMIN, Roles.MANAGER)
  @Patch('accepting-orders')
  toggleOrders(@Body() body: ToggleOrdersDto) {
    return this.settingsService.toggleOrders(body);
  }
}
