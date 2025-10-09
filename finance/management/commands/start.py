import subprocess
import sys

from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Initialize application: migrate, load data, create superuser"

    def handle(self, *args, **options):
        commands = [
            ["python", "manage.py", "migrate"],
            ["python", "manage.py", "load_initial_data"],
            ["python", "manage.py", "create_superuser"],
        ]

        for cmd in commands:
            self.stdout.write(f"Running: {' '.join(cmd)}")
            try:
                result = subprocess.run(cmd, check=True, capture_output=True, text=True)
                self.stdout.write(result.stdout)
            except subprocess.CalledProcessError as e:
                self.stdout.write(self.style.ERROR(f"Error running {' '.join(cmd)}"))
                self.stdout.write(self.style.ERROR(e.stderr))
                sys.exit(1)

        self.stdout.write(self.style.SUCCESS("Application initialized successfully!"))
