import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { RoleName } from '../common/role.enum';
import { Role } from '../roles/role.entity';
import { User } from '../users/user.entity';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(Role) private readonly roles: Repository<Role>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap() {
    for (const name of [RoleName.Borrower, RoleName.LoanOfficer]) {
      const exists = await this.roles.findOne({ where: { roleName: name } });
      if (!exists) await this.roles.save(this.roles.create({ roleName: name }));
    }

    const email = this.config.get<string>('OFFICER_EMAIL');
    const password = this.config.get<string>('OFFICER_PASSWORD');
    if (!email || !password) return;
    if (await this.users.findOne({ where: { email } })) return;

    const role = await this.roles.findOne({ where: { roleName: RoleName.LoanOfficer } });
    if (!role) return;
    await this.users.save(
      this.users.create({
        firstName: 'Default',
        lastName: 'Officer',
        email,
        passwordHash: await bcrypt.hash(password, 10),
        isEmailVerified: true,
        role,
      }),
    );
    this.logger.log(`Seeded loan officer account: ${email}`);
  }
}