# apps/campaigns/management/commands/populate_db.py
import random
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.campaigns.models import Campaign
from apps.commissions.models import Commission, Membership
from apps.tasks.models import Task

User = get_user_model()

class Command(BaseCommand):
    help = 'Populates the database with some initial "fino" data'

    def handle(self, *args, **kwargs):
        self.stdout.write(self.style.SUCCESS('💎 Iniciando carga de datos "finos"...'))

        # 1. Obtener o crear al Lider (Superusuario)
        leader, created = User.objects.get_or_create(
            username='luis',
            defaults={'email': 'luis@mail.com', 'is_staff': True, 'is_superuser': True}
        )
        if created:
            leader.set_password('luis1234')  # Contraseña provisional
            leader.save()
            self.stdout.write(f'✅ Usuario "{leader.username}" creado.')

        # 2. Crear una Campaña Potente
        campaign, created = Campaign.objects.get_or_create(
            name='Campaña Presidencial NODO 2026',
            defaults={
                'description': 'Estrategia integral para la victoria electoral con tecnología de punta.',
                'created_by': leader
            }
        )
        if created:
            self.stdout.write(f'✅ Campaña "{campaign.name}" creada.')

        # 3. Crear Usuarios (Miembros)
        member_data = [
            ('juan_estratega', 'juan@mail.com'),
            ('ana_finanzas', 'ana@mail.com'),
            ('pedro_logistica', 'pedro@mail.com'),
        ]
        members = []
        for username, email in member_data:
            m, created = User.objects.get_or_create(
                username=username,
                defaults={'email': email}
            )
            if created:
                m.set_password('member123')
                m.save()
            members.append(m)
        self.stdout.write(f'✅ {len(members)} Miembros creados.')

        # 4. Crear Comisiones y asignar miembros
        comm_configs = [
            ('Estrategia Digital', 'Gestión de redes, anuncios y Big Data.', leader, members[0]),
            ('Finanzas y Presupuesto', 'Control de gastos y recaudación.', leader, members[1]),
            ('Logística y Territorio', 'Movilización y eventos en campo.', leader, members[2]),
        ]

        for name, desc, coord, member in comm_configs:
            comm, created = Commission.objects.get_or_create(
                name=name,
                campaign=campaign,
                defaults={'description': desc, 'coordinator': coord}
            )
            if created:
                # Añadir al miembro a la comisión
                Membership.objects.get_or_create(
                    user=member, 
                    commission=comm, 
                    defaults={'role': 'MEMBER'}
                )
                # También añadir al coordinador como coordinador en Membership
                Membership.objects.get_or_create(
                    user=coord,
                    commission=comm,
                    defaults={'role': 'COORDINATOR'}
                )
                self.stdout.write(f'✅ Comisión "{name}" configurada.')

                # 5. Crear Tareas para esta comisión
                task_titles = [
                    f"Plan inicial para {name}",
                    f"Reunión de seguimiento {name}",
                    f"Presupuesto Q1 - {name}"
                ]
                for title in task_titles:
                    Task.objects.get_or_create(
                        title=title,
                        commission=comm,
                        defaults={
                            'description': f'Detalle importante para la ejecución de {title}.',
                            'assigned_to': member,
                            'status': random.choice(['PENDING', 'IN_PROGRESS'])
                        }
                    )
                self.stdout.write(f'   📋 3 Tareas añadidas a {name}.')

        self.stdout.write(self.style.SUCCESS('\n✨ ¡Carga de datos completada exitosamente! ✨'))
        self.stdout.write(self.style.WARNING('Usa: luis / contraseña anterior o luis1234'))
