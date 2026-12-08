import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';

describe('API (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const prismaServiceMock = {
      person: {
        findMany: jest.fn().mockResolvedValue([
          { id: 1, name: '織田信長' },
          { id: 2, name: '豊臣秀吉' },
        ]),
        create: jest.fn().mockImplementation(({ data }) => ({
          id: 3,
          ...data,
        })),
      },
      track: {
        findUnique: jest.fn().mockImplementation(({ where }) => {
          if (where.id !== 10) {
            return null;
          }
          return trackRow();
        }),
        count: jest.fn().mockResolvedValue(1),
        findMany: jest.fn().mockImplementation((args) => {
          if (args.select?.id) {
            return [listRow()];
          }
          if (args.select?.release?.select?.releaseDate) {
            return [
              {
                release: {
                  format: 'Single',
                  releaseDate: new Date('1962-10-05T00:00:00.000Z'),
                },
              },
            ];
          }
          return [listRow()];
        }),
      },
      $connect: jest.fn(),
      $disconnect: jest.fn(),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaServiceMock)
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect({ message: 'Welcome to the API!' });
  });

  it('/persons (GET)', () => {
    return request(app.getHttpServer())
      .get('/persons')
      .expect(200)
      .expect([
        { id: 1, name: '織田信長' },
        { id: 2, name: '豊臣秀吉' },
      ]);
  });

  it('/persons (POST)', () => {
    return request(app.getHttpServer())
      .post('/persons')
      .send({ name: '明智光秀' })
      .expect(201)
      .expect({ id: 3, name: '明智光秀' });
  });

  it('/persons (POST) should validate body', () => {
    return request(app.getHttpServer()).post('/persons').send({}).expect(400);
  });

  it('/tracks (GET) filters person and role together', () => {
    return request(app.getHttpServer())
      .get('/tracks')
      .query({ person: 'John Lennon', role: 'vocal', year: 1962 })
      .expect(200)
      .expect({
        total: 1,
        page: 1,
        pageSize: 50,
        years: [1962],
        formats: ['Single'],
        tracks: [
          {
            id: 10,
            title: 'Love Me Do',
            artist: 'The Beatles',
            number: 1,
            release: {
              title: 'Love Me Do',
              format: 'Single',
              year: 1962,
              catalogCode: 'BE-S-01',
              icon: 'BE',
              path: 'beatles',
              category: 'Beatles',
            },
          },
        ],
      });
  });

  it('/tracks (GET) returns 400 when format is unknown', () => {
    return request(app.getHttpServer())
      .get('/tracks')
      .query({ format: 'Cassette' })
      .expect(400);
  });

  it('/tracks/count (GET)', () => {
    return request(app.getHttpServer())
      .get('/tracks/count')
      .expect(200)
      .expect({ total: 1 });
  });

  it('/tracks/:id (GET)', () => {
    return request(app.getHttpServer())
      .get('/tracks/10')
      .expect(200)
      .expect({
        id: 10,
        title: 'Love Me Do',
        artist: 'The Beatles',
        originals: [{ name: 'The Beatles' }],
        songwriters: [
          {
            person: { id: 1, name: 'Lennon-McCartney' },
            billing: 'primary',
          },
        ],
        vocals: [
          { person: { id: 2, name: 'Paul McCartney' }, billing: 'primary' },
          { person: { id: 3, name: 'John Lennon' }, billing: 'secondary' },
        ],
        performers: [
          {
            person: { id: 3, name: 'John Lennon' },
            roles: ['vocals', 'harmonica'],
          },
          { person: { id: 2, name: 'Paul McCartney' }, roles: ['bass'] },
        ],
        producers: [
          { person: { id: 4, name: 'George Martin' }, billing: 'primary' },
        ],
        engineers: [],
        artwork: [
          {
            person: { id: 5, name: 'Robert Freeman' },
            roles: ['photography'],
          },
        ],
        filmDirectors: [],
        mvDirectors: [],
        release: {
          catalogCode: 'BE-S-01',
          title: 'Love Me Do',
          format: 'Single',
          releaseDate: '1962-10-05',
          year: 1962,
          label: 'Parlophone',
          country: 'UK',
          category: 'Beatles',
          icon: 'BE',
          path: 'beatles',
        },
        disc: 1,
        side: 'A',
        number: 1,
        remarks: '備考 / そのまま',
        source: null,
      });
  });

  it('/tracks/:id (GET) returns 404 when the track is missing', () => {
    return request(app.getHttpServer()).get('/tracks/999').expect(404);
  });

  it('/tracks/:id (GET) returns 400 when the id is not an integer', () => {
    return request(app.getHttpServer()).get('/tracks/abc').expect(400);
  });
});

function listRow() {
  return {
    id: 10,
    title: 'Love Me Do',
    artist: 'The Beatles',
    number: 1,
    release: {
      title: 'Love Me Do',
      format: 'Single',
      releaseDate: new Date('1962-10-05T00:00:00.000Z'),
      catalogCode: 'BE-S-01',
      icon: 'BE',
      path: 'beatles',
      category: 'Beatles',
    },
  };
}

function person(id: number, name: string) {
  return { id, name, profile: 'hidden' };
}

function trackRow() {
  return {
    id: 10,
    releaseId: 1,
    title: 'Love Me Do',
    artist: 'The Beatles',
    disc: 1,
    side: 'A',
    number: 1,
    remarks: '備考 / そのまま',
    source: '-',
    originals: [{ id: 1, trackId: 10, name: 'The Beatles' }],
    credits: [
      credit(3, 'John Lennon', 1, 'vocals', 'primary', 0),
      credit(3, 'John Lennon', 2, 'harmonica', 'primary', 1),
      credit(2, 'Paul McCartney', 3, 'bass', 'primary', 2),
      credit(2, 'Paul McCartney', 4, 'vocal', 'primary', 3),
      credit(3, 'John Lennon', 4, 'vocal', 'secondary', 4),
      credit(1, 'Lennon-McCartney', 5, 'songwriter', 'primary', 5),
      credit(4, 'George Martin', 6, 'producer', 'primary', 6),
    ],
    release: {
      id: 1,
      catalogCode: 'BE-S-01',
      title: 'Love Me Do',
      format: 'Single',
      releaseDate: new Date('1962-10-05T00:00:00.000Z'),
      labelId: 1,
      country: 'UK',
      category: 'Beatles',
      icon: 'BE',
      path: 'beatles',
      label: { id: 1, name: 'Parlophone' },
      credits: [
        {
          releaseId: 1,
          personId: 5,
          roleId: 7,
          position: 0,
          person: person(5, 'Robert Freeman'),
          role: { id: 7, name: 'photography' },
        },
      ],
    },
  };
}

function credit(
  personId: number,
  name: string,
  roleId: number,
  role: string,
  billing: 'primary' | 'secondary',
  position: number,
) {
  return {
    trackId: 10,
    personId,
    roleId,
    billing,
    position,
    person: person(personId, name),
    role: { id: roleId, name: role },
  };
}
