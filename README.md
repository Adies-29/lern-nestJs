<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## 🗄️ Database Migration (TypeORM)

Proyek ini menggunakan **TypeORM Migration** untuk mengelola skema database secara terstruktur dan aman.

> [!IMPORTANT]
> Pastikan `synchronize: false` di [src/app.module.ts](src/app.module.ts) agar perubahan entity tidak langsung mengubah database otomatis tanpa melalui file migrasi.

---

### 📋 Ringkasan Perintah (Cheat Sheet)

| Perintah | Deskripsi |
| :--- | :--- |
| `npm run migration:generate -- ./src/migrations/<NamaMigrasi>` | Membuat file migrasi baru berdasarkan perbedaan antara entity kode dan database. |
| `npm run migration:show` | Melihat daftar seluruh migrasi dan statusnya (`[ ]` pending, `[X]` executed). |
| `npm run migration:run` | Menjalankan seluruh file migrasi yang pending ke database. |
| `npm run migration:revert` | Membatalkan/rollback satu migrasi terakhir yang sudah dijalankan. |
| `npm run schema:drop` | Menghapus seluruh tabel di database (gunakan dengan hati-hati). |

---

### 🔄 Alur Sehari-hari (Ketika Menambah / Mengubah Entity)

Gunakan alur ini setiap kali Anda menambah kolom baru, tabel baru, atau mengubah tipe data pada file `.entity.ts`:

1. **Ubah file entity** yang diinginkan (contoh: menambahkan kolom di `src/users/entities/user.entity.ts`).
2. **Generate file migrasi:**
   ```bash
   npm run migration:generate -- ./src/migrations/AddFotoAndIsActiveToUser
   ```
   *File baru `[timestamp]-AddFotoAndIsActiveToUser.ts` akan otomatis dibuat di folder `src/migrations/`.*
3. **Review isi file migrasi** di folder `src/migrations/` untuk memastikan query SQL `up()` dan `down()` sudah sesuai ekspektasi.
4. **Cek status migrasi:**
   ```bash
   npm run migration:show
   # Output: [ ] AddFotoAndIsActiveToUser (pending)
   ```
5. **Jalankan migrasi ke database:**
   ```bash
   npm run migration:run
   ```
6. **Verifikasi kembali:**
   ```bash
   npm run migration:show
   # Output: [X] 1 AddFotoAndIsActiveToUser (sudah aktif)
   ```

---

### 🚀 Alur Memulai Dari Awal (Reset & Fresh Initial Migration)

Gunakan alur ini jika Anda ingin mengosongkan database dan membuat satu file migrasi awal yang bersih (*Initial Migration*) yang mencakup seluruh entity:

1. **Hapus seluruh file migrasi lama:**
   ```bash
   rm -rf src/migrations/* dist/migrations/*
   ```
2. **Kosongkan database:**
   ```bash
   npm run schema:drop
   ```
   *Atau jika ingin me-reset container Docker:*
   ```bash
   docker compose down -v && docker compose up -d
   ```
3. **Generate Initial Migration:**
   ```bash
   npm run migration:generate -- ./src/migrations/InitialMigration
   ```
   *TypeORM akan membuat file SQL yang mencakup pembuatan semua tabel, relasi foreign key, constraint, dan index dari awal.*
4. **Jalankan migrasi ke database:**
   ```bash
   npm run migration:run
   ```
5. **Cek status:**
   ```bash
   npm run migration:show
   ```

---

### ⚠️ Tips & Troubleshooting

1. **Pesan "No changes in database schema were found":**
   Pesan ini muncul jika tidak ada perbedaan antara file entity dan database. Hal ini biasanya terjadi jika:
   - Anda belum mengubah file entity.
   - Atau `synchronize: true` aktif saat `nest start --watch`, sehingga database sudah disinkronkan otomatis sebelum perintah generate dijalankan. Pastikan `synchronize: false` di `src/app.module.ts`.
2. **Naming Convention Kolom:**
   Secara default, PostgreSQL peka huruf besar/kecil (*case-sensitive*) jika menggunakan camelCase. Disarankan selalu menyertakan opsi `name` berformat `snake_case` pada decorator `@Column`:
   ```typescript
   @Column({ name: 'is_active', type: 'boolean', default: true })
   isActive: boolean;
   ```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Observability

In production applications, observability is essential for understanding how your system behaves, detecting issues early, and maintaining reliable performance.

[NestJS Observe](https://observe.nestjs.com) automatically instruments your NestJS application, giving you deep visibility into your system with minimal setup:

- **Distributed tracing:** Follow requests across services and understand how they flow through your system.
- **Waterfall analysis:** Visualize request execution and identify slow operations, bottlenecks, and unexpected delays.
- **Performance analysis:** Analyze application performance in real time and quickly pinpoint areas that need optimization.
- **Metrics:** Track key application and infrastructure metrics to understand system health and performance trends.
- **Logging:** Centralize and correlate logs with traces and other telemetry to make debugging easier.
- **Error tracking:** Detect errors quickly and investigate their root causes with the surrounding context.
- **SLA monitoring:** Track service-level objectives and identify when your application is approaching or exceeding defined thresholds.
- **Alarms and alerts:** Set up alerts for critical errors, performance degradation, SLA violations, and other anomalies so your team can react quickly.

To add it to this project:

```bash
$ npm install @nestjs/observe
```

Then follow the [setup guide](https://docs.nestjs.com/observability/overview) - it takes a single import and an app key.

The free plan needs no payment details and covers 300,000 events a month. You can also browse the [live demo](https://www.observe-demo.nestjs.com/dashboard) first - the whole dashboard over a busy service's data, with nothing to install.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Auto-instrument your application with [NestJS Observe](https://observe.nestjs.com). Distributed tracing, metrics, and logging made easy. Error tracking and performance monitoring for your NestJS applications.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
