
exports.up = (knex) =>
  knex.schema.createTable('votos', (table) => {
    table.increments('id').primary()
    table.integer('proceso_id').unsigned().notNullable()
    table.integer('persona_id').unsigned().notNullable()
    table.integer('candidato_id').unsigned().notNullable()
    table.dateTime('fecha_voto').notNullable().defaultTo(knex.fn.now())

    table.foreign('proceso_id').references('id').inTable('procesos')
    table.foreign('persona_id').references('id').inTable('personas')
    table.foreign('candidato_id').references('id').inTable('candidatos')

    table.unique(['proceso_id', 'persona_id'])
  })

exports.down = (knex) => knex.schema.dropTableIfExists('votos')
